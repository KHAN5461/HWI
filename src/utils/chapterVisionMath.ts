import { clamp01, clampRange, smoothstep01 } from './scrollStoryMath';

export interface VisionPillarState {
  activeIndex: number;
  pillarProgress: number;
  railScale: number;
}

export interface VisionImageFrame {
  scale: number;
  yPercent: number;
  clipInsetPct: number;
  clipRadiusPx: number;
}

/**
 * Maps normalized scroll progress [0..1] across the pinned Chapter Vision runway
 * into the active mission pillar index, local pillar progress, and vertical crimson spine scale.
 */
export function computeActiveVisionPillar(
  progress: number,
  pillarCount: number
): VisionPillarState {
  const count = Math.max(1, Math.floor(pillarCount));
  const c = clamp01(progress);

  if (count === 1) {
    return {
      activeIndex: 0,
      pillarProgress: c,
      railScale: Math.max(0.08, c),
    };
  }

  const scaled = c * count;
  const activeIndex = Math.min(count - 1, Math.floor(scaled));
  const pillarProgress = activeIndex === count - 1 && c >= 1 ? 1 : clamp01(scaled - activeIndex);
  const railScale = clampRange(0.12 + c * 0.88, 0.12, 1);

  return {
    activeIndex,
    pillarProgress,
    railScale,
  };
}

/**
 * Converts ScrollTrigger scroll velocity (px/sec) into a clamped horizontal skew angle (deg)
 * for kinetic horizontal manifesto typography.
 */
export function computeVelocitySkewDeg(
  velocityPxPerSec: number,
  maxDeg = 4
): number {
  if (!Number.isFinite(velocityPxPerSec) || velocityPxPerSec === 0) return 0;
  const limit = Math.max(0.5, Math.abs(maxDeg));
  const raw = -velocityPxPerSec / 650;
  return clampRange(raw, -limit, limit) || 0;
}

/**
 * Computes scrubbed architectural clip-path reveal + Ken Burns parallax transform
 * for the Chapter Vision studio photograph across scroll progress [0..1].
 */
export function computeVisionImageFrame(progress: number): VisionImageFrame {
  const c = clamp01(progress);
  const revealT = smoothstep01(clamp01(c / 0.28));

  const clipInsetPct = Number(((1 - revealT) * 7.5).toFixed(3));
  const clipRadiusPx = Number(((1 - revealT) * 20).toFixed(2));
  const scale = Number((1.22 - c * 0.2).toFixed(4));
  const yPercent = Number((-5 + c * 10).toFixed(3));

  return {
    scale,
    yPercent,
    clipInsetPct,
    clipRadiusPx,
  };
}
