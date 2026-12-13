import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOWL_CORE,
  BOWL_HEIGHT,
  BOWL_INTRO_START,
  BOWL_OUTSIDE,
  BOWL_RIM,
  BOWL_WIDTH,
  bowlColorFromFill,
  computeIntroBowl,
  renderBowlPixels,
  sampleBowlTable,
} from './bowlEngine';
import {
  ACCENT_HL_RGB,
  DARK_ACCENT_RGB,
  DARK_GHOST_RGB,
  INK_RGB,
  REVEAL_ACCENT_RGB,
  WHITE_RGB,
  computeLetterLocalProgress,
  computeLetterStyle,
} from './letterReveal';
import { computeScrollChoreography } from './scrollChoreography';

test('sampleBowlTable matches exact keys, interpolates midpoints, and clamps bounds', () => {
  assert.deepEqual(sampleBowlTable(0), { tip: 0.3, half: 0.34, soft: 0.22 });
  assert.deepEqual(sampleBowlTable(-0.5), { tip: 0.3, half: 0.34, soft: 0.22 });
  assert.deepEqual(sampleBowlTable(1.8), { tip: 2.4, half: 3.0, soft: 0.1 });
  assert.deepEqual(sampleBowlTable(3.0), { tip: 2.4, half: 3.0, soft: 0.1 });

  const mid = sampleBowlTable(0.53); // halfway between 0.40 and 0.66
  assert.ok(Math.abs(mid.tip - 1.0) < 1e-6);
  assert.ok(Math.abs(mid.half - 0.42) < 1e-6);
  assert.ok(Math.abs(mid.soft - 0.175) < 1e-6);
});

test('computeIntroBowl holds pure start before 250ms and completes at 1300ms', () => {
  const target = sampleBowlTable(0);
  const before = computeIntroBowl(100, target);
  assert.equal(before.inIntro, true);
  assert.deepEqual(before.params, BOWL_INTRO_START);

  const mid = computeIntroBowl(250 + 525, target);
  assert.equal(mid.inIntro, true);
  assert.ok(Math.abs(mid.progress - 0.5) < 1e-6);
  assert.ok(Math.abs(mid.params.tip - 0.0) < 1e-6);

  const after = computeIntroBowl(1350, target);
  assert.equal(after.inIntro, false);
  assert.deepEqual(after.params, target);
});

test('bowlColorFromFill transitions white -> periwinkle rim -> sky cyan core', () => {
  assert.deepEqual(bowlColorFromFill(0), [...BOWL_OUTSIDE]);
  assert.deepEqual(bowlColorFromFill(0.38), [...BOWL_RIM]);
  assert.deepEqual(bowlColorFromFill(1), [...BOWL_CORE]);
});

test('renderBowlPixels produces pure white at intro start, bowl at q=0, and full cyan at q=1.43', () => {
  const buf = new Uint8ClampedArray(BOWL_WIDTH * BOWL_HEIGHT * 4);
  const aspect = 1440 / 900;

  // Intro start: pure white page, zero NaN
  renderBowlPixels(buf, BOWL_WIDTH, BOWL_HEIGHT, aspect, BOWL_INTRO_START);
  assert.equal(buf[0], 255);
  assert.equal(buf[1], 255);
  assert.equal(buf[2], 255);
  assert.equal(buf[3], 255);

  // q = 0: top-center is sky-cyan, bottom-center is pure white
  renderBowlPixels(buf, BOWL_WIDTH, BOWL_HEIGHT, aspect, sampleBowlTable(0));
  const topCenterIdx = (2 * BOWL_WIDTH + Math.floor(BOWL_WIDTH / 2)) * 4;
  assert.deepEqual(
    [buf[topCenterIdx], buf[topCenterIdx + 1], buf[topCenterIdx + 2]],
    [...BOWL_CORE]
  );
  const bottomCenterIdx = ((BOWL_HEIGHT - 2) * BOWL_WIDTH + Math.floor(BOWL_WIDTH / 2)) * 4;
  assert.deepEqual(
    [buf[bottomCenterIdx], buf[bottomCenterIdx + 1], buf[bottomCenterIdx + 2]],
    [...BOWL_OUTSIDE]
  );

  // q = 1.43: entire screen flooded solid sky-cyan including bottom corner
  renderBowlPixels(buf, BOWL_WIDTH, BOWL_HEIGHT, aspect, sampleBowlTable(1.43));
  const bottomCornerIdx = ((BOWL_HEIGHT - 1) * BOWL_WIDTH + (BOWL_WIDTH - 1)) * 4;
  assert.deepEqual(
    [buf[bottomCornerIdx], buf[bottomCornerIdx + 1], buf[bottomCornerIdx + 2]],
    [...BOWL_CORE]
  );
});

test('letter reveal maps t through ghost/blur -> accent -> final (and accent highlight for Hal)', () => {
  const heroPalette = {
    final: INK_RGB,
    accent: REVEAL_ACCENT_RGB,
    ghost: WHITE_RGB,
    hlFinal: ACCENT_HL_RGB,
  };

  const s0 = computeLetterStyle(0, heroPalette, false);
  assert.equal(s0.opacity, 0);
  assert.equal(s0.blur, 8);
  assert.deepEqual([s0.r, s0.g, s0.b], [...WHITE_RGB]);

  const s35 = computeLetterStyle(0.35, heroPalette, false);
  assert.equal(s35.opacity, 1);
  assert.ok(Math.abs(s35.blur - 1.5) < 1e-6);
  assert.deepEqual([s35.r, s35.g, s35.b], [...WHITE_RGB]);

  const s70 = computeLetterStyle(0.7, heroPalette, false);
  assert.equal(s70.opacity, 1);
  assert.ok(Math.abs(s70.blur) < 1e-6);
  assert.deepEqual([s70.r, s70.g, s70.b], [...REVEAL_ACCENT_RGB]);

  const s100 = computeLetterStyle(1, heroPalette, false);
  assert.equal(s100.opacity, 1);
  assert.equal(s100.blur, 0);
  assert.deepEqual([s100.r, s100.g, s100.b], [...INK_RGB]);

  const s100Hl = computeLetterStyle(1, heroPalette, true);
  assert.deepEqual([s100Hl.r, s100Hl.g, s100Hl.b], [...ACCENT_HL_RGB]);

  const darkPalette = {
    final: WHITE_RGB,
    accent: DARK_ACCENT_RGB,
    ghost: DARK_GHOST_RGB,
  };
  const d0 = computeLetterStyle(0, darkPalette, false);
  assert.deepEqual([d0.r, d0.g, d0.b], [...DARK_GHOST_RGB]);
  const d70 = computeLetterStyle(0.7, darkPalette, false);
  assert.deepEqual([d70.r, d70.g, d70.b], [...DARK_ACCENT_RGB]);
  const d100 = computeLetterStyle(1, darkPalette, false);
  assert.deepEqual([d100.r, d100.g, d100.b], [...WHITE_RGB]);

  assert.equal(computeLetterLocalProgress(0, 0, 20, 0.35), 0);
  assert.equal(computeLetterLocalProgress(1, 19, 20, 0.35), 1);
});

test('scroll choreography computes statement rise, reveal, nav CTA threshold, dark split, and ship zoom', () => {
  const atTop = computeScrollChoreography(0, 900, 3000);
  assert.equal(atTop.statementReveal, 0);
  assert.equal(atTop.navCtaVisible, false);
  assert.ok(Math.abs(atTop.statementRisePx - 0.205 * 900) < 1e-6);
  assert.equal(atTop.splitHeadlineReveal, 0);
  assert.equal(atTop.splitRowVisible, false);
  assert.equal(atTop.shipScale, 1.08);

  // Mid statement: q = 1.43 -> p = (1.43 - 0.56)/2.03 = 0.4285 > 0.4
  const midStmt = computeScrollChoreography(1.43 * 900, 900, 2000);
  assert.ok(midStmt.statementReveal > 0.4);
  assert.equal(midStmt.navCtaVisible, true);
  assert.equal(midStmt.statementRisePx, 0);

  // Dark split settled at top (splitTop = 0)
  const atSplit = computeScrollChoreography(3.75 * 900, 900, 0);
  assert.equal(atSplit.splitHeadlineReveal, 1);
  assert.equal(atSplit.splitRowVisible, true);
  assert.equal(atSplit.shipScale, 1);
});
