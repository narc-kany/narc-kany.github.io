'use strict';
// Bundle order of the shared sources. Used by build.mjs and by the unit-test loader.
module.exports = {
  js: [
    'core/module.js',
    'core/math.js',
    'core/Emitter.js',
    'core/dom.js',
    'core/ticker.js',
    'core/Component.js',
    'data/meta.js',
    'services/Store.js',
    'services/theme.js',
    'services/shortcuts.js',
    'services/toast.js',
    'motion/motion.js',
    'layout/chrome.js',
    'boot.js',
  ],
  css: ['fonts.css', 'tokens.css','base.css', 'components.css', 'motion.css', 'app-shell.css'],
};
