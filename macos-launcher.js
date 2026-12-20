// Opens the desktop simulator (/macos/) in a full-viewport frame. Nothing is fetched until the click;
// removing the frame discards every simulator style, listener, timer and audio element.
(function () {
  'use strict';
  var button = document.getElementById('macos-launch');
  if (!button) return;
  var session = null;

  function open() {
    if (session) return;
    var overlay = document.createElement('div');
    overlay.id = 'macos-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'macOS Simulator');

    var frame = document.createElement('iframe');
    frame.id = 'macos-frame';
    frame.title = 'macOS Simulator';
    // Same-origin frames get these by default, so deny them explicitly.
    frame.allow = "camera 'none'; microphone 'none'; geolocation 'none'; fullscreen 'none'";
    frame.src = 'macos/index.html';

    // Shown at once, until the simulator draws its own identical boot screen (it posts
    // desktop:boot), so the click never lands on a blank or white frame.
    var boot = document.createElement('div');
    boot.id = 'macos-boot';
    boot.setAttribute('aria-hidden', 'true');
    boot.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M7 8.5l2.5 2L7 12.5M12.5 13h4M9 21h6M12 17v4"/></svg>' +
      '<div class="macos-boot-bar"><span></span></div>';
    frame.addEventListener('load', function () {
      frame.focus();
      // Fallback if the handshake never arrives: show whatever the frame has.
      setTimeout(reveal, 2500);
    });

    var closer = document.createElement('button');
    closer.type = 'button';
    closer.id = 'macos-close';
    closer.setAttribute('aria-label', 'Close simulator and return to portfolio');
    closer.title = closer.getAttribute('aria-label');
    closer.textContent = '✕';
    closer.addEventListener('click', close);

    var background = Array.prototype.filter.call(document.body.children, function (el) { return !el.inert; });
    background.forEach(function (el) { el.inert = true; });
    session = { overlay: overlay, frame: frame, boot: boot, background: background, overflow: document.documentElement.style.overflow };
    document.documentElement.style.overflow = 'hidden';

    overlay.appendChild(frame);
    overlay.appendChild(boot);
    overlay.appendChild(closer);
    document.body.appendChild(overlay);
  }

  function reveal() {
    if (!session || !session.boot) return;
    session.frame.classList.add('is-ready');
    session.boot.remove();
    session.boot = null;
  }

  function close(event, section) {
    if (!session) return;
    session.overlay.remove();
    session.background.forEach(function (el) { el.inert = false; });
    document.documentElement.style.overflow = session.overflow;
    session = null;
    button.focus({ preventScroll: true });
    if (section) window.SolarPortfolio.goTo(section);
  }

  button.addEventListener('click', open);
  window.addEventListener('message', function (event) {
    if (!session || event.origin !== window.location.origin || event.source !== session.frame.contentWindow) return;
    if (event.data && event.data.type === 'desktop:boot') reveal();
    if (event.data && event.data.type === 'desktop:exit') close(event, event.data.section);
  });
})();
