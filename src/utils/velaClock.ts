export interface VelaSlide {
  id: 'message' | 'browse' | 'transact' | 'build';
  word: string;
  tint: string;
  iconUrl: string;
  iconAlt: string;
}

export const VELA_SLIDES: readonly VelaSlide[] = [
  {
    id: 'message',
    word: 'Ideate',
    tint: '#E9C22E',
    iconUrl:
      'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/83de7c35-dd91-4e56-bfb8-0ffafc83d0e0.webp',
    iconAlt: 'Ideation chat bubble icon',
  },
  {
    id: 'browse',
    word: 'Sprint',
    tint: '#F2772F',
    iconUrl:
      'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/4d952211-0474-48cc-af48-58f68b3b7525.webp',
    iconAlt: 'Sprint spark star icon',
  },
  {
    id: 'transact',
    word: 'Ship',
    tint: '#3FB874',
    iconUrl:
      'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e2e91fca-5b3f-4e0e-a437-8a581592e407.webp',
    iconAlt: 'Ship cycle arrows icon',
  },
  {
    id: 'build',
    word: 'Demo',
    tint: '#C564C4',
    iconUrl:
      'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/6b32bb47-4ad6-4938-a637-c997b373c68b.webp',
    iconAlt: 'Live demo globe icon',
  },
];

export const VELA_SLOT_MS = 1750;
export const VELA_ENTER_MS = 500;
export const VELA_ICON_DELAY_MS = 60;
export const VELA_LEAVE_MS = 420;
export const VELA_CROSSFADE_MS = 770;
export const VELA_CYCLE_MS = VELA_SLOT_MS * VELA_SLIDES.length; // 7000ms

export interface VelaWordMotion {
  opacity: number;
  translateYEm: number;
  blurPx: number;
  scale: number;
}

export interface VelaIconMotion {
  opacity: number;
  translateYEm: number;
  scale: number;
  rotateDeg: number;
  blurPx: number;
}

export interface VelaFrameState {
  activeIndex: number;
  localMs: number;
  word: VelaWordMotion;
  icon: VelaIconMotion;
  panelOpacities: [number, number, number, number];
  panelDrift: Array<{ xPct: number; yPct: number }>;
  appStoreFlash: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInCubic(t: number): number {
  const u = clamp01(t);
  return u * u * u;
}

function smoothstep01(t: number): number {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
}

export function computeVelaFrame(
  clockMs: number,
  reducedMotion = false
): VelaFrameState {
  const count = VELA_SLIDES.length;

  if (reducedMotion) {
    return {
      activeIndex: 1, // Still "Browse" state
      localMs: VELA_ENTER_MS,
      word: { opacity: 1, translateYEm: 0, blurPx: 0, scale: 1 },
      icon: { opacity: 1, translateYEm: 0, scale: 1, rotateDeg: 0, blurPx: 0 },
      panelOpacities: [0, 1, 0, 0],
      panelDrift: [
        { xPct: 0, yPct: 0 },
        { xPct: 0, yPct: 0 },
        { xPct: 0, yPct: 0 },
        { xPct: 0, yPct: 0 },
      ],
      appStoreFlash: false,
    };
  }

  const safeMs = Math.max(0, clockMs);
  const cycleMs = safeMs % VELA_CYCLE_MS;
  const activeIndex = Math.floor(cycleMs / VELA_SLOT_MS) % count;
  const localMs = cycleMs - activeIndex * VELA_SLOT_MS;

  const leaveStart = VELA_SLOT_MS - VELA_LEAVE_MS; // 1330ms

  // Idle float for icon (±0.028em, ±3deg)
  const bobY = Math.sin(safeMs * 0.0028) * 0.028;
  const bobRot = Math.cos(safeMs * 0.0021) * 3.0;

  let word: VelaWordMotion;
  let icon: VelaIconMotion;

  if (localMs < VELA_ENTER_MS) {
    const ew = easeOutCubic(localMs / VELA_ENTER_MS);
    word = {
      opacity: ew,
      translateYEm: 0.32 * (1 - ew),
      blurPx: 10 * (1 - ew),
      scale: 0.96 + 0.04 * ew,
    };
  } else if (localMs > leaveStart) {
    const lw = easeInCubic((localMs - leaveStart) / VELA_LEAVE_MS);
    word = {
      opacity: 1 - lw,
      translateYEm: -0.16 * lw,
      blurPx: 8 * lw,
      scale: 1,
    };
  } else {
    word = {
      opacity: 1,
      translateYEm: 0,
      blurPx: 0,
      scale: 1,
    };
  }

  const iconEnterEnd = VELA_ICON_DELAY_MS + VELA_ENTER_MS;
  if (localMs < VELA_ICON_DELAY_MS) {
    icon = {
      opacity: 0,
      translateYEm: 0.32,
      scale: 0.7,
      rotateDeg: -14,
      blurPx: 10,
    };
  } else if (localMs < iconEnterEnd) {
    const ei = easeOutCubic((localMs - VELA_ICON_DELAY_MS) / VELA_ENTER_MS);
    icon = {
      opacity: ei,
      translateYEm: 0.32 * (1 - ei) + bobY * ei,
      scale: 0.7 + 0.3 * ei,
      rotateDeg: -14 * (1 - ei) + bobRot * ei,
      blurPx: 8 * (1 - ei),
    };
  } else if (localMs > leaveStart) {
    const li = easeInCubic((localMs - leaveStart) / VELA_LEAVE_MS);
    icon = {
      opacity: 1 - li,
      translateYEm: -0.16 * li + bobY * (1 - li),
      scale: 1,
      rotateDeg: bobRot * (1 - li),
      blurPx: 8 * li,
    };
  } else {
    icon = {
      opacity: 1,
      translateYEm: bobY,
      scale: 1,
      rotateDeg: bobRot,
      blurPx: 0,
    };
  }

  // Panel colour crossfades over a 0.77s window straddling each word boundary
  const halfFade = VELA_CROSSFADE_MS / 2; // 385ms
  const panelOpacities: [number, number, number, number] = [0, 0, 0, 0];

  if (safeMs < halfFade) {
    // Initial load: start directly on Message (index 0) without blending from Build web
    panelOpacities[0] = 1;
  } else if (localMs < halfFade) {
    // Straddling transition from previous slot -> active slot
    const prevIndex = (activeIndex + count - 1) % count;
    const blend = smoothstep01((localMs + halfFade) / VELA_CROSSFADE_MS);
    panelOpacities[prevIndex] = 1 - blend;
    panelOpacities[activeIndex] = blend;
  } else if (localMs > VELA_SLOT_MS - halfFade) {
    // Straddling transition from active slot -> next slot
    const nextIndex = (activeIndex + 1) % count;
    const blend = smoothstep01((localMs - (VELA_SLOT_MS - halfFade)) / VELA_CROSSFADE_MS);
    panelOpacities[activeIndex] = 1 - blend;
    panelOpacities[nextIndex] = blend;
  } else {
    panelOpacities[activeIndex] = 1;
  }

  // Slow organic drift on gradient layers (±2.2% X / ±1.6% Y)
  const panelDrift = VELA_SLIDES.map((_, idx) => ({
    xPct: Math.sin(safeMs * 0.00045 + idx * 1.6) * 2.2,
    yPct: Math.cos(safeMs * 0.00037 + idx * 1.1) * 1.6,
  }));

  // App Store flashes black while "Build web" (index 3) holds
  const appStoreFlash = activeIndex === 3 && localMs >= 320 && localMs <= leaveStart;

  return {
    activeIndex,
    localMs,
    word,
    icon,
    panelOpacities,
    panelDrift,
    appStoreFlash,
  };
}
