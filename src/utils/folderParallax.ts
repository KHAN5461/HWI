export interface FolderParallaxState {
  /** Normalized scroll progress from 0 (open) to 1 (folder fully closed). */
  progress: number;
  /** Back cover (.vela-panel) scale as it tucks inside the folder (1 -> 0.92). */
  panelScale: number;
  /** Back cover vertical drift in vh units (0 -> -6.5). */
  panelTranslateYVh: number;
  /** Back cover top corner radius in px as it recedes (0 -> 24). */
  panelRadiusPx: number;
  /** Darkening veil opacity over the receding back cover (0 -> 0.42). */
  scrimOpacity: number;
  /** Subtle upward parallax offset (px) for the inner hero text as it tucks away. */
  heroContentShiftPx: number;
  /** Shadow intensity cast by the rising S-notch folder lip (0.04 -> 0.24). */
  flapShadowOpacity: number;
  /** Whether the folder flap has closed far enough to dock the compact top bar. */
  isClosed: boolean;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Pure scroll-to-transform math for the folder-closing parallax hero.
 * The folder closes smoothly across the first 78% of viewport height scrolled:
 *  - .vela-panel (back cover) sticks at top:0, gently scales down, drifts slightly up, and dims.
 *  - .vela-strip (front folder flap with S-notch) rises over the panel and casts a dynamic shadow.
 */
export function computeFolderParallax(
  scrollY: number,
  viewportHeight: number,
  reducedMotion = false
): FolderParallaxState {
  const safeHeight = Math.max(viewportHeight, 1);
  const closeDistance = safeHeight * 0.78;
  const progress = clamp01(scrollY / closeDistance);

  if (reducedMotion) {
    return {
      progress,
      panelScale: 1,
      panelTranslateYVh: 0,
      panelRadiusPx: 0,
      scrimOpacity: 0,
      heroContentShiftPx: 0,
      flapShadowOpacity: 0.08,
      isClosed: progress >= 0.88,
    };
  }

  const eased = smoothstep(progress);
  // Shadow peaks mid-close as the folder edge sweeps across the hero, then settles softly.
  const midArc = Math.sin(progress * Math.PI);

  return {
    progress,
    panelScale: 1 - eased * 0.065,
    panelTranslateYVh: eased * 2.4,
    panelRadiusPx: eased * 24,
    scrimOpacity: eased * 0.44,
    heroContentShiftPx: eased === 0 ? 0 : -eased * 18,
    flapShadowOpacity: 0.05 + midArc * 0.19 + eased * 0.05,
    isClosed: progress >= 0.85,
  };
}

/**
 * Determines when the rising folder sheet (.vela-strip) is close enough to touch
 * the top viewport edge so that header.vela-nav smoothly converts into folder tabs.
 */
export function shouldConvertHeaderToTabs(
  stripTopPx: number,
  thresholdPx = 116
): boolean {
  if (!Number.isFinite(stripTopPx)) return false;
  return stripTopPx <= thresholdPx;
}

