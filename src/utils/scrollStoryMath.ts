export type UnifiedNavMode = 'pill' | 'cover' | 'tabs';

export interface UnifiedNavInput {
  activePage: string;
  scrollY: number;
  viewportHeight: number;
  stripTopPx: number | null;
  deepHomeReached: boolean;
  isDarkZone: boolean;
  docProgress: number;
}

export interface UnifiedNavState {
  mode: UnifiedNavMode;
  isDark: boolean;
  showCta: boolean;
  progress: number;
}

export interface HorizontalManifestoFrame {
  clampedProgress: number;
  maxTranslatePx: number;
  translateXPx: number;
}

export interface PeelingCardFrame {
  index: number;
  yPx: number;
  zPx: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isInteractive: boolean;
}

export interface PeelingStackResult {
  cards: PeelingCardFrame[];
  activeIndex: number;
  badgeRotationDeg: number;
  clampedProgress: number;
}

export interface InertiaImpulse {
  impulseX: number;
  impulseY: number;
  impulseRotDeg: number;
}

export interface SpringStep {
  value: number;
  velocity: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function clampRange(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return value < min ? min : value > max ? max : value;
}

export function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Resolves the unified navigation bar presentation across Home and all sub-pages:
 * - Home top / statement: floating frosted pill (`pill`)
 * - Home deep sections (split, manifesto, events, guilds): full-width numbered folder tabs (`tabs`)
 * - Sub-page hero cover: transparent full-bleed cover header (`cover`)
 * - Sub-page folder closed (stripTop <= 116px): full-width numbered folder tabs (`tabs`)
 */
export function computeUnifiedNavState(input: UnifiedNavInput): UnifiedNavState {
  const vh = Math.max(input.viewportHeight, 1);
  const progress = clamp01(input.docProgress);
  const isHome = input.activePage === 'home';

  if (isHome) {
    if (input.deepHomeReached) {
      return {
        mode: 'tabs',
        isDark: input.isDarkZone,
        showCta: true,
        progress,
      };
    }
    return {
      mode: 'pill',
      isDark: input.isDarkZone,
      showCta: input.scrollY >= vh * 0.52,
      progress,
    };
  }

  const isTabs = input.stripTopPx !== null && input.stripTopPx <= 116;
  return {
    mode: isTabs ? 'tabs' : 'cover',
    isDark: isTabs ? input.isDarkZone : false,
    showCta: true,
    progress,
  };
}

/**
 * Maps vertical scroll progress [0..1] inside the tall Horizontal Manifesto section
 * into a sideways translation along the track.
 */
export function computeHorizontalManifesto(
  progress: number,
  trackWidthPx: number,
  viewportWidthPx: number
): HorizontalManifestoFrame {
  const clampedProgress = clamp01(progress);
  const maxTranslatePx = Math.max(0, trackWidthPx - viewportWidthPx);
  const translateXPx = -clampedProgress * maxTranslatePx || 0;
  return {
    clampedProgress,
    maxTranslatePx,
    translateXPx,
  };
}

/**
 * Determines whether a horizontally scrolling word or chapter badge has entered
 * its reveal trigger zone from the right edge of the viewport.
 */
export function isManifestoItemRevealed(
  itemLeftPx: number,
  viewportWidthPx: number,
  isMobile: boolean
): boolean {
  const threshold = viewportWidthPx * (isMobile ? 0.96 : 0.88);
  return itemLeftPx <= threshold;
}

/**
 * Computes per-card 3D peeling stack transforms and rotating stamp angle
 * for the pinned Event Showcase (Kolibrie-style 3D deck choreography).
 */
export function computePeelingStackFrames(
  progress: number,
  cardCount: number,
  viewportHeight: number,
  reducedMotion = false
): PeelingStackResult {
  const count = Math.max(1, Math.floor(cardCount));
  const clampedProgress = clamp01(progress);
  const vh = Math.max(viewportHeight, 480);

  if (count === 1) {
    return {
      cards: [
        {
          index: 0,
          yPx: 0,
          zPx: 0,
          scale: 1,
          opacity: 1,
          zIndex: 1,
          isInteractive: true,
        },
      ],
      activeIndex: 0,
      badgeRotationDeg: 0,
      clampedProgress,
    };
  }

  const totalSteps = count - 1;
  const scaled = clampedProgress * totalSteps;
  const activeIndex = clampRange(Math.round(scaled), 0, totalSteps);
  const badgeRotationDeg = reducedMotion ? 0 : clampedProgress * 180;

  const depthStepPx = 120;
  const yOffsetStepPx = 30;
  const peelDropPx = vh * 0.88;

  const completedSteps = Math.min(Math.floor(scaled), totalSteps);
  const stepLocal = completedSteps >= totalSteps ? 0 : scaled - completedSteps;
  const advanceEase = smoothstep01(stepLocal);

  const cards: PeelingCardFrame[] = [];

  for (let i = 0; i < count; i++) {
    const zIndex = count - i;

    if (reducedMotion) {
      const isCurrent = i === activeIndex;
      cards.push({
        index: i,
        yPx: isCurrent ? 0 : 20,
        zPx: isCurrent ? 0 : -80,
        scale: isCurrent ? 1 : 0.94,
        opacity: isCurrent ? 1 : 0,
        zIndex,
        isInteractive: isCurrent,
      });
      continue;
    }

    if (i < completedSteps) {
      // Already peeled off the bottom of the deck
      cards.push({
        index: i,
        yPx: peelDropPx,
        zPx: 0,
        scale: 0.96,
        opacity: 0,
        zIndex,
        isInteractive: false,
      });
    } else if (i === completedSteps && completedSteps < totalSteps) {
      // Front card peeling downward with power2.in gravity + late fade
      const dropEase = stepLocal * stepLocal;
      const opacity =
        stepLocal <= 0.65 ? 1 : clamp01(1 - (stepLocal - 0.65) / 0.3);
      cards.push({
        index: i,
        yPx: dropEase * peelDropPx,
        zPx: 0,
        scale: 1 - dropEase * 0.04,
        opacity,
        zIndex,
        isInteractive: stepLocal < 0.45,
      });
    } else {
      // Queued card smoothly stepping forward by 1 layer as front peels
      const rawSlot = i - completedSteps;
      const slot = Math.max(0, rawSlot - advanceEase);
      const opacity = slot > 3.6 ? 0 : clamp01(1 - Math.max(0, slot - 2.6) * 0.45);
      cards.push({
        index: i,
        yPx: slot * yOffsetStepPx || 0,
        zPx: -slot * depthStepPx || 0,
        scale: clampRange(1 - slot * 0.03, 0.85, 1),
        opacity,
        zIndex,
        isInteractive: slot < 0.35,
      });
    }
  }

  return {
    cards,
    activeIndex,
    badgeRotationDeg,
    clampedProgress,
  };
}

/**
 * Computes differential vertical parallax offset for floating Team gallery frames.
 */
export function computeParallaxOffset(
  progress: number,
  speed: number,
  distancePx = 110
): number {
  const c = clamp01(progress);
  return (0.5 - c) * distancePx * speed;
}

/**
 * Converts pointer swipe velocity and lever-arm offset into a clamped physical
 * impulse (x, y, rotation) for Kolibrie-style inertia flick cards.
 */
export function computeInertiaImpulse(
  vxPxPerSec: number,
  vyPxPerSec: number,
  offsetXPx: number,
  offsetYPx: number,
  cardRadiusPx = 140
): InertiaImpulse {
  const radius = Math.max(cardRadiusPx, 24);
  const vx = clampRange(vxPxPerSec / 1000, -2.5, 2.5);
  const vy = clampRange(vyPxPerSec / 1000, -2.5, 2.5);
  const nx = clampRange(offsetXPx / radius, -1, 1);
  const ny = clampRange(offsetYPx / radius, -1, 1);

  const impulseX = clampRange(vx * 36, -54, 54);
  const impulseY = clampRange(vy * 36, -54, 54);
  const torque = nx * vy - ny * vx;
  const impulseRotDeg = clampRange(torque * 18, -14, 14);

  return { impulseX, impulseY, impulseRotDeg };
}

/**
 * Single deterministic spring-damper integration step for smooth inertia return-to-rest.
 */
export function stepSpringDamp(
  current: number,
  target: number,
  velocity: number,
  stiffness = 140,
  damping = 14,
  dtSec = 1 / 60
): SpringStep {
  const dt = clampRange(dtSec, 0.001, 0.05);
  const force = (target - current) * stiffness;
  const nextVelocity = (velocity + force * dt) * Math.exp(-damping * dt);
  const nextValue = current + nextVelocity * dt;
  return { value: nextValue, velocity: nextVelocity };
}

/**
 * Maps normalized vertical scroll progress [0..1] across the Home Team Flock
 * into the currently centered lead index [0..count-1].
 */
export function computeActiveFlockIndex(progress: number, count: number): number {
  const safeCount = Math.max(1, Math.floor(count));
  const c = clamp01(progress);
  return Math.min(safeCount - 1, Math.floor(c * safeCount));
}

