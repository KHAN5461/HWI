import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFolderParallax,
  shouldConvertHeaderToTabs,
} from './folderParallax';

test('folder parallax starts completely open at scrollY = 0', () => {
  const state = computeFolderParallax(0, 900, false);
  assert.equal(state.progress, 0);
  assert.equal(state.panelScale, 1);
  assert.equal(state.panelTranslateYVh, 0);
  assert.equal(state.panelRadiusPx, 0);
  assert.equal(state.scrimOpacity, 0);
  assert.equal(state.isClosed, false);
});

test('folder parallax recedes back cover and raises shadow mid-scroll', () => {
  const mid = computeFolderParallax(351, 900, false);
  assert.ok(mid.progress > 0.48 && mid.progress < 0.52);
  assert.ok(mid.panelScale < 0.98 && mid.panelScale > 0.94);
  assert.ok(mid.panelTranslateYVh > 0.8 && mid.panelTranslateYVh < 1.8);
  assert.ok(mid.scrimOpacity > 0.15 && mid.scrimOpacity < 0.3);
  assert.ok(mid.flapShadowOpacity > 0.2);
  assert.equal(mid.isClosed, false);
});

test('folder parallax reaches closed state after 78% viewport scroll', () => {
  const closed = computeFolderParallax(820, 900, false);
  assert.equal(closed.progress, 1);
  assert.ok(Math.abs(closed.panelScale - 0.935) < 0.001);
  assert.equal(closed.panelRadiusPx, 24);
  assert.equal(closed.isClosed, true);
});

test('folder parallax respects prefers-reduced-motion', () => {
  const reduced = computeFolderParallax(450, 900, true);
  assert.equal(reduced.panelScale, 1);
  assert.equal(reduced.panelTranslateYVh, 0);
  assert.equal(reduced.scrimOpacity, 0);
  assert.equal(reduced.heroContentShiftPx, 0);
});

test('shouldConvertHeaderToTabs triggers only when rising folder edge nears top edge', () => {
  assert.equal(shouldConvertHeaderToTabs(675), false);
  assert.equal(shouldConvertHeaderToTabs(180), false);
  assert.equal(shouldConvertHeaderToTabs(116), true);
  assert.equal(shouldConvertHeaderToTabs(42), true);
  assert.equal(shouldConvertHeaderToTabs(-200), true);
});
