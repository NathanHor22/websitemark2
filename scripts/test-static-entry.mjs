import assert from 'node:assert/strict';

// GitHub Pages serves app.js directly. Link its native imports before running
// any browser initialization, so a bundler-only import fails this check.
globalThis.window = { matchMedia: () => ({ matches: false }) };
let initializer;
globalThis.document = {
  readyState: 'loading',
  addEventListener(event, listener) {
    if (event === 'DOMContentLoaded') initializer = listener;
  },
};

await import('../app.js');
assert.equal(typeof initializer, 'function');
console.log('Static client entry loaded without a bundler.');
