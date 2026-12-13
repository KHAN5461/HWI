import { clamp } from './bowlEngine';

export interface ScrollState {
  q: number;
  statementRisePx: number;
  statementReveal: number;
  navCtaVisible: boolean;
  splitHeadlineReveal: number;
  splitRowVisible: boolean;
  shipScale: number;
}

export function computeScrollChoreography(
  scrollY: number,
  innerHeight: number,
  splitTop: number
): ScrollState {
  const h = Math.max(innerHeight, 1);
  const q = scrollY / h;

  const s = clamp((q - 0.69) / 0.74, 0, 1);
  const statementRisePx = 0.205 * (1 - s) * (1 - s) * h;

  const statementReveal = clamp((q - 0.56) / 2.03, 0, 1);
  const navCtaVisible = statementReveal > 0.4;

  const splitHeadlineReveal = clamp((0.8 - splitTop / h) / 0.65, 0, 1);
  const splitRowVisible = splitHeadlineReveal > 0.92;

  const shipProgress = clamp(1 - splitTop / h, 0, 1);
  const shipScale = 1.08 - 0.08 * shipProgress;

  return {
    q,
    statementRisePx,
    statementReveal,
    navCtaVisible,
    splitHeadlineReveal,
    splitRowVisible,
    shipScale,
  };
}
