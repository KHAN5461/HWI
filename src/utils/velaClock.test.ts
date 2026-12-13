import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VELA_CYCLE_MS,
  VELA_SLIDES,
  VELA_SLOT_MS,
  computeVelaFrame,
} from './velaClock';

test('VELA_SLIDES contains 4 ordered slides with exact words and tints', () => {
  assert.deepEqual(
    VELA_SLIDES.map((s) => s.word),
    ['Ideate', 'Sprint', 'Ship', 'Demo']
  );
  assert.deepEqual(
    VELA_SLIDES.map((s) => s.tint),
    ['#E9C22E', '#F2772F', '#3FB874', '#C564C4']
  );
});

test('reducedMotion returns a still Browse state', () => {
  const frame = computeVelaFrame(4200, true);
  assert.equal(frame.activeIndex, 1);
  assert.equal(frame.word.opacity, 1);
  assert.equal(frame.word.blurPx, 0);
  assert.deepEqual(frame.panelOpacities, [0, 1, 0, 0]);
  assert.equal(frame.appStoreFlash, false);
});

test('slot timing cycles every 1.75s, enters with icon delay, leaves with blur, and flashes App Store on Build web', () => {
  // Start of Message (t = 0): word entering from +0.32em blurred, icon delayed by 60ms
  const t0 = computeVelaFrame(0);
  assert.equal(t0.activeIndex, 0);
  assert.equal(t0.word.opacity, 0);
  assert.equal(t0.word.blurPx, 10);
  assert.equal(t0.icon.opacity, 0);
  assert.equal(t0.icon.rotateDeg, -14);
  assert.deepEqual(t0.panelOpacities, [1, 0, 0, 0]);

  // Mid hold of Browse (slot 1, t = 1750 + 800 = 2550ms)
  const browseHold = computeVelaFrame(VELA_SLOT_MS + 800);
  assert.equal(browseHold.activeIndex, 1);
  assert.equal(browseHold.word.opacity, 1);
  assert.equal(browseHold.word.blurPx, 0);
  assert.equal(browseHold.icon.opacity, 1);
  assert.deepEqual(browseHold.panelOpacities, [0, 1, 0, 0]);
  assert.equal(browseHold.appStoreFlash, false);

  // Boundary crossfade straddling Message -> Browse (t = 1750ms exact -> 50/50 blend)
  const boundary = computeVelaFrame(VELA_SLOT_MS);
  assert.ok(Math.abs(boundary.panelOpacities[0] - 0.5) < 1e-6);
  assert.ok(Math.abs(boundary.panelOpacities[1] - 0.5) < 1e-6);

  // Build web hold (slot 3, t = 3 * 1750 + 700) triggers App Store black flash
  const buildHold = computeVelaFrame(3 * VELA_SLOT_MS + 700);
  assert.equal(buildHold.activeIndex, 3);
  assert.equal(buildHold.appStoreFlash, true);

  // Loops cleanly after 7000ms
  const wrapped = computeVelaFrame(VELA_CYCLE_MS + 800);
  assert.equal(wrapped.activeIndex, 0);
});
