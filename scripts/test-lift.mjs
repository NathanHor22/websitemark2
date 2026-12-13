import assert from 'node:assert/strict';
import { homeStroke } from '../js/lift-motion.js';

for (const start of [0, 0.25, 0.5, 0.75, 1]) {
  const sample = homeStroke(start);
  assert.equal(sample(-8).position, start);
  const frames = Array.from({ length: 201 }, (_, i) => sample(i * 10));
  assert.equal(frames[0].position, start);
  assert.ok(frames.every((f) => f.position >= 0 && f.position <= 1));
  assert.ok(Math.max(...frames.map((f) => f.position)) >= 0.38);
  const hit = frames.findIndex((f) => f.age >= 0);
  assert.ok(hit > 0 && hit < 70);
  assert.equal(frames[hit].position, 0);
  assert.ok(frames[hit + 4].compression > 0.8);
  assert.ok(frames[hit + 11].position > 0);
  assert.equal(frames.filter((f, i) => f.flash && !frames[i - 1]?.flash).length, 2);
  assert.ok(frames.at(-1).done);
  assert.equal(frames.at(-1).position, 0);
}
console.log('Home drop, buffers, rebound and LED timing passed.');
