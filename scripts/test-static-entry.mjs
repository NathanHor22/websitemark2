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

const { inspectManuals } = await import('../js/boot-checks.js');
const { crc32 } = await import('node:zlib');
const manuals = {};
for (const name of ['gamefrontendskills', 'hardwareagent']) {
  manuals[name] = (await import('../src/repository-readmes/' + name + '.js')).default;
}
const reports = inspectManuals(manuals);
assert.equal(reports.length, 2);
for (const report of reports) {
  assert.ok(report.ok, report.name + ' checksum mismatch');
  const bytes = Buffer.from(manuals[report.name]);
  assert.equal(report.blocks.length, Math.ceil(bytes.length / 64));
  for (const { offset, size, checksum } of report.blocks) {
    assert.equal(parseInt(checksum, 16), crc32(bytes.subarray(offset, offset + size)));
  }
}
assert.deepEqual(inspectManuals({ ...manuals, hardwareagent: manuals.hardwareagent + '!' }).map(r => r.ok), [true, false]);
assert.ok(inspectManuals({}).every(r => !r.ok));
