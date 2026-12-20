// Zero-dependency headless Chrome driver: Chrome DevTools Protocol over a minimal WebSocket client.
import { request } from 'node:http';
import { randomBytes } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- WebSocket (RFC 6455, client side) ---------- */

function encodeFrame(opcode, payload) {
  const length = payload.length;
  const extra = length < 126 ? 0 : length < 65536 ? 2 : 8;
  const header = Buffer.alloc(2 + extra + 4);
  header[0] = 0x80 | opcode;
  if (extra === 0) header[1] = 0x80 | length;
  else if (extra === 2) {
    header[1] = 0x80 | 126;
    header.writeUInt16BE(length, 2);
  } else {
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(length), 2);
  }
  const mask = randomBytes(4);
  mask.copy(header, 2 + extra);
  const masked = Buffer.from(payload);
  for (let i = 0; i < masked.length; i++) masked[i] ^= mask[i & 3];
  return Buffer.concat([header, masked]);
}

function connectWebSocket(port, urlPath, onMessage, onClose) {
  return new Promise((resolve, reject) => {
    const req = request({
      host: '127.0.0.1',
      port,
      path: urlPath,
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Key': randomBytes(16).toString('base64'),
        'Sec-WebSocket-Version': '13',
      },
    });
    req.on('error', reject);
    req.on('response', (res) => reject(new Error('WebSocket upgrade refused: ' + res.statusCode)));
    req.on('upgrade', (res, socket, head) => {
      let buffer = Buffer.alloc(0);
      let fragments = [];
      const read = (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        for (;;) {
          if (buffer.length < 2) return;
          const fin = (buffer[0] & 0x80) !== 0;
          const opcode = buffer[0] & 0x0f;
          let length = buffer[1] & 0x7f;
          let offset = 2;
          if (length === 126) {
            if (buffer.length < 4) return;
            length = buffer.readUInt16BE(2);
            offset = 4;
          } else if (length === 127) {
            if (buffer.length < 10) return;
            length = Number(buffer.readBigUInt64BE(2));
            offset = 10;
          }
          if (buffer.length < offset + length) return;
          const payload = buffer.subarray(offset, offset + length);
          buffer = buffer.subarray(offset + length);
          if (opcode === 0x8) return socket.end();
          if (opcode === 0x9) socket.write(encodeFrame(0xa, payload));
          else if (opcode <= 0x2) {
            fragments.push(payload);
            if (fin) {
              onMessage(Buffer.concat(fragments).toString('utf8'));
              fragments = [];
            }
          }
        }
      };
      socket.on('data', read);
      socket.on('error', () => {});
      socket.on('close', onClose);
      if (head.length) read(head);
      resolve({
        send: (text) => socket.write(encodeFrame(0x1, Buffer.from(text, 'utf8'))),
        close: () => socket.destroy(),
      });
    });
    req.end();
  });
}

/* ---------- Browser ---------- */

export function findBrowser() {
  const { PROGRAMFILES = '', 'PROGRAMFILES(X86)': x86 = '', LOCALAPPDATA = '' } = process.env;
  const candidates = [
    process.env.CHROME_PATH,
    ...[PROGRAMFILES, x86, LOCALAPPDATA].map((base) => base && path.join(base, 'Google/Chrome/Application/chrome.exe')),
    ...[x86, PROGRAMFILES].map((base) => base && path.join(base, 'Microsoft/Edge/Application/msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const found = candidates.find((c) => c && existsSync(c));
  if (!found) throw new Error('No Chrome or Edge found. Set CHROME_PATH.');
  return found;
}

export async function launch() {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'apps-e2e-'));
  const child = spawn(
    findBrowser(),
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--user-data-dir=' + profile,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const kill = async () => {
    if (child.exitCode === null) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      else child.kill('SIGKILL');
    }
    // Windows holds profile locks briefly after exit.
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {});
  };

  try {
    let port;
    let wsPath;
    for (let i = 0; i < 200 && !wsPath; i++) {
      await sleep(50);
      const text = await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
      [port, wsPath] = text.trim().split('\n');
    }
    if (!wsPath) throw new Error('Chrome did not open a DevTools port');

    let nextId = 0;
    const pending = new Map();
    const sessions = new Map();
    const socket = await connectWebSocket(
      Number(port),
      wsPath.trim(),
      (text) => {
        const message = JSON.parse(text);
        if (message.id) {
          const call = pending.get(message.id);
          pending.delete(message.id);
          if (!call) return;
          if (message.error) call.reject(new Error(call.method + ': ' + message.error.message));
          else call.resolve(message.result);
        } else sessions.get(message.sessionId)?.(message.method, message.params);
      },
      () => pending.forEach((call) => call.reject(new Error('Browser connection closed')))
    );

    const send = (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        const id = ++nextId;
        const timer = setTimeout(() => reject(new Error('CDP timeout: ' + method)), 20000);
        pending.set(id, {
          method,
          resolve: (v) => (clearTimeout(timer), resolve(v)),
          reject: (e) => (clearTimeout(timer), reject(e)),
        });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
      });

    return {
      newPage: () => createPage(send, sessions),
      async close() {
        await send('Browser.close').catch(() => {});
        socket.close();
        await sleep(200);
        await kill();
      },
    };
  } catch (error) {
    await kill();
    throw error;
  }
}

/* ---------- Page ---------- */

const KEYS = {
  Backspace: { code: 'Backspace', windowsVirtualKeyCode: 8 },
  ArrowLeft: { code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
  ArrowRight: { code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  ArrowUp: { code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  ArrowDown: { code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  Escape: { code: 'Escape', windowsVirtualKeyCode: 27 },
  PageUp: { code: 'PageUp', windowsVirtualKeyCode: 33 },
  PageDown: { code: 'PageDown', windowsVirtualKeyCode: 34 },
  End: { code: 'End', windowsVirtualKeyCode: 35 },
  Home: { code: 'Home', windowsVirtualKeyCode: 36 },
  Enter: { code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Tab: { code: 'Tab', windowsVirtualKeyCode: 9 },
  ' ': { code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
};

async function createPage(send, sessions) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  const errors = [];
  const requests = new Map();
  const urls = [];
  let loaded = () => {};

  sessions.set(sessionId, (method, params) => {
    if (method === 'Page.loadEventFired') loaded();
    else if (method === 'Runtime.exceptionThrown') {
      const d = params.exceptionDetails;
      errors.push('pageerror: ' + (d.exception?.description || d.text));
    } else if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || params.type === 'assert')) {
      errors.push('console.error: ' + params.args.map((a) => a.value ?? a.description).join(' '));
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      errors.push('log: ' + params.entry.text + ' ' + (params.entry.url || ''));
    } else if (method === 'Network.requestWillBeSent') {
      requests.set(params.requestId, params.request.url);
      urls.push(params.request.url);
    }
    else if (method === 'Network.loadingFailed' && !params.canceled) {
      errors.push('load failed: ' + requests.get(params.requestId) + ' ' + params.errorText);
    } else if (method === 'Network.responseReceived' && params.response.status >= 400) {
      errors.push('HTTP ' + params.response.status + ': ' + params.response.url);
    }
  });

  for (const domain of ['Page', 'Runtime', 'Network', 'Log']) await call(domain + '.enable');

  const page = {
    errors,
    /* Every URL requested so far, including by same-origin frames. */
    urls,
    /* scheme: 'light' | 'dark'. Motion is reduced by default so positions are stable. */
    emulate(scheme = 'light', { motion = 'reduce' } = {}) {
      return call('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: scheme },
          { name: 'prefers-reduced-motion', value: motion },
        ],
      });
    },
    /* Real pointer input at viewport coordinates. */
    mouse(x, y) {
      return call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    },
    wheel(x, y, deltaX, deltaY) {
      return call('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX, deltaY });
    },
    /* Runs before the page's own scripts on every later navigation. */
    inject(source) {
      return call('Page.addScriptToEvaluateOnNewDocument', { source });
    },
    viewport(width, height) {
      return call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    },
    async eval(expression) {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    },
    async waitFor(expression, timeout = 5000) {
      const end = Date.now() + timeout;
      for (;;) {
        if (await page.eval(expression).catch(() => false)) return;
        if (Date.now() > end) throw new Error('Timed out waiting for: ' + expression);
        await sleep(30);
      }
    },
    async goto(url, ready = 'document.documentElement.hasAttribute("data-app-ready")') {
      const done = new Promise((resolve) => (loaded = resolve));
      const result = await call('Page.navigate', { url });
      if (result.errorText) throw new Error(url + ': ' + result.errorText);
      await done;
      await page.waitFor(ready);
    },
    async reload() {
      const done = new Promise((resolve) => (loaded = resolve));
      await call('Page.reload');
      await done;
      await page.waitFor('document.documentElement.hasAttribute("data-app-ready")');
    },
    /* A real mouse click; fails if something else covers the element's centre.
       `frame` is a selector for a same-origin iframe that holds the element. */
    async click(selector, { frame } = {}) {
      const q = JSON.stringify(selector);
      const point = await page.eval(`(() => {
        const frame = ${frame ? `document.querySelector(${JSON.stringify(frame)})` : 'null'};
        const document_ = frame ? frame.contentDocument : document;
        const offset = frame ? frame.getBoundingClientRect() : { left: 0, top: 0 };
        const el = document_.querySelector(${q});
        if (!el) return 'missing';
        // Instant: a page with smooth scrolling would still be moving when the point is measured.
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return 'invisible';
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hit = document_.elementFromPoint(x, y);
        return hit && (el === hit || el.contains(hit)) ? { x: x + offset.left, y: y + offset.top } : 'covered';
      })()`);
      if (typeof point === 'string') throw new Error(`click ${selector}: ${point}`);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await call('Input.dispatchMouseEvent', { type, x: point.x, y: point.y, button: 'left', clickCount: 1 });
      }
    },
    /* Press at the first point, move through the rest with the button held, release at the last. */
    async drag(points, stepMs = 16) {
      const [first, ...rest] = points;
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: first[0], y: first[1] });
      await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: first[0], y: first[1], button: 'left', buttons: 1, clickCount: 1 });
      for (const [x, y] of rest) {
        await sleep(stepMs);
        await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
      }
      const [x, y] = points[points.length - 1];
      await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
    },
    /* A finger tap; call touch() first. */
    async tap(x, y) {
      await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await sleep(40);
      await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    },
    touch() {
      return call('Emulation.setTouchEmulationEnabled', { enabled: true });
    },
    async clickAt(x, y) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      }
    },
    async press(key, { shift = false } = {}) {
      const info = KEYS[key] || { text: key };
      const base = { key, modifiers: shift ? 8 : 0, code: info.code, windowsVirtualKeyCode: info.windowsVirtualKeyCode };
      await call('Input.dispatchKeyEvent', { ...base, type: info.text ? 'keyDown' : 'rawKeyDown', text: info.text });
      await call('Input.dispatchKeyEvent', { ...base, type: 'keyUp' });
    },
    async type(selector, text, { frame } = {}) {
      const root = frame ? `document.querySelector(${JSON.stringify(frame)}).contentDocument` : 'document';
      await page.eval(`(() => { const el = ${root}.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error("type: no element " + ${JSON.stringify(selector)}); el.focus(); el.select(); })()`);
      if (text) await call('Input.insertText', { text });
      else await page.press('Backspace');
    },
    /* For <select> and range inputs. */
    setValue(selector, value) {
      return page.eval(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        el.value = ${JSON.stringify(String(value))};
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
    },
    text(selector) {
      return page.eval(`document.querySelector(${JSON.stringify(selector)}).textContent.trim()`);
    },
    count(selector) {
      return page.eval(`document.querySelectorAll(${JSON.stringify(selector)}).length`);
    },
    async screenshot({ full = true } = {}) {
      const { data } = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full });
      return Buffer.from(data, 'base64');
    },
    async close() {
      sessions.delete(sessionId);
      await send('Target.disposeBrowserContext', { browserContextId });
    },
  };
  await page.emulate('light');
  await page.viewport(1280, 800);
  return page;
}
