import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDeckIndex,
  computeNextDeckIndex,
  computeSnapIndexFromScroll,
  formatDeckCounter,
} from './mobileDeckMath.ts';

test('mobileDeckMath clamps bounds and computes snap index cleanly', () => {
  assert.equal(clampDeckIndex(-2, 5), 0);
  assert.equal(clampDeckIndex(9, 5), 4);
  assert.equal(clampDeckIndex(2, 0), 0);

  assert.equal(computeSnapIndexFromScroll(0, 320, 5), 0);
  assert.equal(computeSnapIndexFromScroll(315, 320, 5), 1);
  assert.equal(computeSnapIndexFromScroll(1290, 320, 5), 4);
  assert.equal(computeSnapIndexFromScroll(2400, 320, 5), 4);
});

test('mobileDeckMath steps prev/next safely and formats padded counters', () => {
  assert.equal(computeNextDeckIndex(0, -1, 5), 0);
  assert.equal(computeNextDeckIndex(0, 1, 5), 1);
  assert.equal(computeNextDeckIndex(4, 1, 5), 4);
  assert.equal(computeNextDeckIndex(4, -1, 5), 3);

  assert.equal(formatDeckCounter(0, 5), '01 / 05');
  assert.equal(formatDeckCounter(3, 6), '04 / 06');
  assert.equal(formatDeckCounter(12, 5), '05 / 05');
});
