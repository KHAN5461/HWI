import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeActiveFlockIndex,
  computeHorizontalManifesto,
  computeInertiaImpulse,
  computeParallaxOffset,
  computePeelingStackFrames,
  computeUnifiedNavState,
  isManifestoItemRevealed,
  stepSpringDamp,
} from './scrollStoryMath';

test('computeUnifiedNavState transitions smoothly across pill, cover, and tabs modes', () => {
  const homeHero = computeUnifiedNavState({
    activePage: 'home',
    scrollY: 120,
    viewportHeight: 900,
    stripTopPx: null,
    deepHomeReached: false,
    isDarkZone: false,
    docProgress: 0.05,
  });
  assert.equal(homeHero.mode, 'pill');
  assert.equal(homeHero.showCta, false);
  assert.equal(homeHero.isDark, false);

  const homeDeepDark = computeUnifiedNavState({
    activePage: 'home',
    scrollY: 3200,
    viewportHeight: 900,
    stripTopPx: null,
    deepHomeReached: true,
    isDarkZone: true,
    docProgress: 0.55,
  });
  assert.equal(homeDeepDark.mode, 'tabs');
  assert.equal(homeDeepDark.showCta, true);
  assert.equal(homeDeepDark.isDark, true);
  assert.equal(homeDeepDark.progress, 0.55);

  const subCover = computeUnifiedNavState({
    activePage: 'events',
    scrollY: 40,
    viewportHeight: 900,
    stripTopPx: 540,
    deepHomeReached: false,
    isDarkZone: false,
    docProgress: 0.02,
  });
  assert.equal(subCover.mode, 'cover');
  assert.equal(subCover.isDark, false);

  const subTabs = computeUnifiedNavState({
    activePage: 'team',
    scrollY: 920,
    viewportHeight: 900,
    stripTopPx: 80,
    deepHomeReached: false,
    isDarkZone: true,
    docProgress: 0.48,
  });
  assert.equal(subTabs.mode, 'tabs');
  assert.equal(subTabs.isDark, true);
});

test('computeHorizontalManifesto clamps progress and translates track proportionally', () => {
  const start = computeHorizontalManifesto(-0.2, 4200, 1440);
  assert.equal(start.clampedProgress, 0);
  assert.equal(start.translateXPx, 0);

  const mid = computeHorizontalManifesto(0.5, 4200, 1440);
  assert.equal(mid.maxTranslatePx, 2760);
  assert.equal(mid.translateXPx, -1380);

  const end = computeHorizontalManifesto(1.4, 4200, 1440);
  assert.equal(end.clampedProgress, 1);
  assert.equal(end.translateXPx, -2760);

  assert.equal(isManifestoItemRevealed(1200, 1440, false), true);
  assert.equal(isManifestoItemRevealed(1350, 1440, false), false);
  assert.equal(isManifestoItemRevealed(370, 390, true), true);
});

test('computePeelingStackFrames peels front card, advances rear cards, and rotates badge 0..180deg', () => {
  const atStart = computePeelingStackFrames(0, 5, 900, false);
  assert.equal(atStart.activeIndex, 0);
  assert.equal(atStart.badgeRotationDeg, 0);
  assert.equal(atStart.cards[0].yPx, 0);
  assert.equal(atStart.cards[0].zPx, 0);
  assert.equal(atStart.cards[0].opacity, 1);
  assert.equal(atStart.cards[1].zPx, -120);
  assert.ok(atStart.cards[0].zIndex > atStart.cards[1].zIndex);

  const midFirstPeel = computePeelingStackFrames(0.125, 5, 900, false);
  assert.ok(midFirstPeel.cards[0].yPx > 0);
  assert.equal(midFirstPeel.cards[0].opacity, 1);
  assert.ok(midFirstPeel.cards[1].zPx > -120 && midFirstPeel.cards[1].zPx < 0);

  const atEnd = computePeelingStackFrames(1, 5, 900, false);
  assert.equal(atEnd.activeIndex, 4);
  assert.equal(atEnd.badgeRotationDeg, 180);
  assert.equal(atEnd.cards[0].opacity, 0);
  assert.equal(atEnd.cards[4].yPx, 0);
  assert.equal(atEnd.cards[4].zPx, 0);
  assert.equal(atEnd.cards[4].opacity, 1);
  assert.equal(atEnd.cards[4].isInteractive, true);

  const reduced = computePeelingStackFrames(0.5, 5, 900, true);
  assert.equal(reduced.badgeRotationDeg, 0);
  assert.equal(reduced.activeIndex, 2);
  assert.equal(reduced.cards[2].opacity, 1);
  assert.equal(reduced.cards[0].opacity, 0);
});

test('computeParallaxOffset, computeInertiaImpulse, and stepSpringDamp behave deterministically', () => {
  assert.equal(computeParallaxOffset(0.5, 1.2, 100), 0);
  assert.ok(computeParallaxOffset(0, 1.2, 100) > 0);
  assert.ok(computeParallaxOffset(1, 1.2, 100) < 0);

  const impulse = computeInertiaImpulse(1500, -800, 90, -50, 140);
  assert.ok(impulse.impulseX > 0 && impulse.impulseX <= 54);
  assert.ok(impulse.impulseY < 0 && impulse.impulseY >= -54);
  assert.ok(Math.abs(impulse.impulseRotDeg) <= 14);

  let val = 40;
  let vel = 120;
  for (let i = 0; i < 180; i++) {
    const next = stepSpringDamp(val, 0, vel, 160, 14, 1 / 60);
    val = next.value;
    vel = next.velocity;
  }
  assert.ok(Math.abs(val) < 0.2, `Expected spring to settle near 0, got ${val}`);
});

test('computeActiveFlockIndex maps scroll progress across leads deterministically', () => {
  assert.equal(computeActiveFlockIndex(-0.2, 6), 0);
  assert.equal(computeActiveFlockIndex(0, 6), 0);
  assert.equal(computeActiveFlockIndex(0.5, 6), 3);
  assert.equal(computeActiveFlockIndex(1, 6), 5);
  assert.equal(computeActiveFlockIndex(1.5, 6), 5);
});
