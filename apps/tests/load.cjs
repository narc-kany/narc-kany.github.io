'use strict';
// Loads the shared runtime into Node, in bundle order, and returns the APPS namespace.
const path = require('node:path');
const order = require('../tools/order.cjs');

for (const file of order.js) require(path.join(__dirname, '..', 'shared', 'js', file));

module.exports = globalThis.APPS;
