import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeActiveVisionPillar,
  computeVelocitySkewDeg,
  computeVisionImageFrame,
} from './chapterVisionMath';

test('computeActiveVisionPillar maps scroll progress across 4 mission pillars cleanly', () => {
  const start = computeActiveVisionPillar(0, 4);
  assert.equal(start.activeIndex, 0);
  assert.equal(start.pillarProgress, 0);
  assert.ok(start.railScale >= 0.12 && start.railScale <= 0.13);

  const second = computeActiveVisionPillar(0.3, 4);
  assert.equal(second.activeIndex, 1);

  const third = computeActiveVisionPillar(0.62, 4);
  assert.equal(third.activeIndex, 2);

  const end = computeActiveVisionPillar(1, 4);
  assert.equal(end.activeIndex, 3);
  assert.equal(end.pillarProgress, 1);
  assert.equal(end.railScale, 1);
});

test('computeVelocitySkewDeg clamps extreme scroll velocities safely', () => {
  assert.equal(computeVelocitySkewDeg(0), 0);
  assert.equal(computeVelocitySkewDeg(Number.NaN), 0);
  assert.equal(computeVelocitySkewDeg(10000, 4), -4);
  assert.equal(computeVelocitySkewDeg(-10000, 4), 4);
  assert.ok(computeVelocitySkewDeg(650, 4) < 0);
});

test('computeVisionImageFrame opens inset clip smoothly and zooms from 1.22 to 1.02', () => {
  const start = computeVisionImageFrame(0);
  assert.equal(start.scale, 1.22);
  assert.equal(start.clipInsetPct, 7.5);
  assert.equal(start.clipRadiusPx, 20);

  const revealed = computeVisionImageFrame(0.3);
  assert.equal(revealed.clipInsetPct, 0);
  assert.equal(revealed.clipRadiusPx, 0);

  const end = computeVisionImageFrame(1);
  assert.equal(end.scale, 1.02);
  assert.equal(end.yPercent, 5);
});
