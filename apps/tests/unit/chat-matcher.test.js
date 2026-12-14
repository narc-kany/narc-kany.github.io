'use strict';
// The Messages self-chat: a deterministic, client-side matcher over the portfolio data.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const src = (...p) => pathToFileURL(path.join(__dirname, '..', '..', '..', 'macos-src', 'src', ...p)).href;
const load = () => import(src('data', 'chat.js'));
const all = (r) => [...r.text, ...r.actions.map((a) => `${a.label} ${a.href || a.open}`)].join(' ');

test('each chip, in order, lands on its own topic', async () => {
  const { reply } = await load();
  const { selfChat } = await import(src('data', 'recommendations.js'));
  assert.deepStrictEqual(
    selfChat.chips.map((c) => reply(c).topic),
    ['jev', 'cloud', 'dodi', 'bhogar', 'agents', 'connect'],
  );
});

test('the six topics answer with their architecture specifics', async () => {
  const { reply } = await load();
  const has = (q, words) => {
    const out = all(reply(q));
    for (const w of words) assert.ok(out.includes(w), `${q} → missing "${w}" in: ${out}`);
  };
  has('Jev & System-1 AI', ['System-1', 'routing', 'LLM-as-a-Judge']);
  has('AWS · GCP · Postgres', ['PostgreSQL', 'AWS S3', 'GCP']);
  has('Multi-Agent & MCP', ['LangGraph', 'MCP']);
  has('What is dodi?', ['Latent Space', 'Medium']);
  has('Bhogar (Quantum ML)', ['PennyLane', 'PyTorch', 'RDKit', 'IRJET']);
  has("Let's Connect", ['mailto:sivanesh.developer69@gmail.com', 'linkedin.com/in/sivaneshs', 'github.com/narc-kany']);
});

test('free typing finds the right topic', async () => {
  const { reply } = await load();
  const cases = {
    'where do you work now?': 'experience',
    'Tell me about your education': 'education',
    'which degree did you do at BITS': 'education',
    'what is your tech stack': 'skills',
    'show me your projects': 'projects',
    'any live demos or apps?': 'apps',
    'can I see your resume': 'resume',
    'where are you based': 'location',
    'how do I email you': 'connect',
    'postgres': 'cloud',
    'quantum drug discovery': 'bhogar',
    'langgraph agents': 'agents',
    'hello': 'greeting',
  };
  for (const [q, topic] of Object.entries(cases)) assert.strictEqual(reply(q).topic, topic, q);
});

test('answers carry facts from the data layer', async () => {
  const { reply } = await load();
  assert.match(all(reply('where do you work now?')), /EXL/);
  assert.match(all(reply('where are you based')), /Chennai, Tamil Nadu, India/);
  assert.match(all(reply('show me your projects')), /Bhogar.*PAS-FDR.*Marketing System.*SAHADEV.*MDM/s);
});

test('unknown input falls back with suggestions and is deterministic', async () => {
  const { reply } = await load();
  const a = reply('zzqx florp');
  assert.strictEqual(a.topic, 'fallback');
  assert.ok(a.actions.some((x) => x.open && x.open.startsWith('ask:')), 'fallback offers chips');
  assert.deepStrictEqual(reply('zzqx florp'), a);
  assert.strictEqual(reply('').topic, 'fallback');
});

test('links open safely: externals are https or mailto, internals name an app', async () => {
  const { reply } = await load();
  const { selfChat } = await import(src('data', 'recommendations.js'));
  for (const q of [...selfChat.chips, 'projects', 'apps', 'resume', 'education']) {
    for (const a of reply(q).actions) {
      if (a.href) assert.match(a.href, /^(https:\/\/|mailto:|\.\.\/)/, `${q}: ${a.href}`);
      else assert.match(a.open, /^(notes|finder|safari|terminal|thread|ask):?/, `${q}: ${a.open}`);
    }
  }
});
