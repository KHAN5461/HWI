export interface BowlParams {
  tip: number;
  half: number;
  soft: number;
}

export interface BowlKey extends BowlParams {
  q: number;
}

export type RGB = readonly [number, number, number];

export const BOWL_WIDTH = 96;
export const BOWL_HEIGHT = 60;
export const BOWL_SEGMENTS = 48;
export const BOWL_RND = 0.25;
export const BOWL_EXPONENT = 0.72;

export const BOWL_CORE: RGB = [228, 150, 165]; // #e496a5 rose-maroon core
export const BOWL_RIM: RGB = [245, 213, 220]; // #f5d5dc pale mauve-rose rim
export const BOWL_OUTSIDE: RGB = [255, 255, 255]; // #ffffff

export const BOWL_INTRO_START: BowlParams = {
  tip: -0.3,
  half: 0.3,
  soft: 0.1,
};

export const BOWL_INTRO_DELAY_MS = 250;
export const BOWL_INTRO_DURATION_MS = 1050;

export const BOWL_KEYS: readonly BowlKey[] = [
  { q: 0.0, tip: 0.3, half: 0.34, soft: 0.22 },
  { q: 0.03, tip: 0.45, half: 0.38, soft: 0.26 },
  { q: 0.08, tip: 0.65, half: 0.38, soft: 0.22 },
  { q: 0.18, tip: 0.8, half: 0.38, soft: 0.22 },
  { q: 0.4, tip: 0.95, half: 0.38, soft: 0.19 },
  { q: 0.66, tip: 1.05, half: 0.46, soft: 0.16 },
  { q: 0.87, tip: 1.05, half: 0.66, soft: 0.13 },
  { q: 1.15, tip: 1.1, half: 0.9, soft: 0.1 },
  { q: 1.43, tip: 1.3, half: 1.6, soft: 0.1 },
  { q: 1.8, tip: 2.4, half: 3.0, soft: 0.1 },
];

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function smoothstep(x: number): number {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function sampleBowlTable(q: number): BowlParams {
  const first = BOWL_KEYS[0];
  if (q <= first.q) {
    return { tip: first.tip, half: first.half, soft: first.soft };
  }
  const last = BOWL_KEYS[BOWL_KEYS.length - 1];
  if (q >= last.q) {
    return { tip: last.tip, half: last.half, soft: last.soft };
  }
  for (let i = 0; i < BOWL_KEYS.length - 1; i++) {
    const a = BOWL_KEYS[i];
    const b = BOWL_KEYS[i + 1];
    if (q >= a.q && q <= b.q) {
      const u = (q - a.q) / (b.q - a.q);
      return {
        tip: lerp(a.tip, b.tip, u),
        half: lerp(a.half, b.half, u),
        soft: lerp(a.soft, b.soft, u),
      };
    }
  }
  return { tip: last.tip, half: last.half, soft: last.soft };
}

export function computeIntroBowl(elapsedMs: number, target: BowlParams): {
  params: BowlParams;
  inIntro: boolean;
  progress: number;
} {
  if (elapsedMs < BOWL_INTRO_DELAY_MS) {
    return {
      params: { ...BOWL_INTRO_START },
      inIntro: true,
      progress: 0,
    };
  }
  const raw = (elapsedMs - BOWL_INTRO_DELAY_MS) / BOWL_INTRO_DURATION_MS;
  if (raw < 1) {
    const u = smoothstep(raw);
    return {
      params: {
        tip: lerp(BOWL_INTRO_START.tip, target.tip, u),
        half: lerp(BOWL_INTRO_START.half, target.half, u),
        soft: lerp(BOWL_INTRO_START.soft, target.soft, u),
      },
      inIntro: true,
      progress: u,
    };
  }
  return {
    params: { ...target },
    inIntro: false,
    progress: 1,
  };
}

export function applyIdleDrift(params: BowlParams, timeMs: number, driftWeight = 1): BowlParams {
  return {
    tip: params.tip + Math.sin(timeMs * 0.00033 + 1.3) * 0.02 * driftWeight,
    half: params.half + Math.sin(timeMs * 0.0005) * 0.015 * driftWeight,
    soft: params.soft,
  };
}

export function chaseBowlParams(cur: BowlParams, tgt: BowlParams, factor = 0.12): BowlParams {
  return {
    tip: cur.tip + (tgt.tip - cur.tip) * factor,
    half: cur.half + (tgt.half - cur.half) * factor,
    soft: cur.soft + (tgt.soft - cur.soft) * factor,
  };
}

export function bowlColorFromFill(g: number): [number, number, number] {
  const c = clamp(g, 0, 1);
  if (c < 0.38) {
    const u = smoothstep(c / 0.38);
    return [
      Math.round(lerp(BOWL_OUTSIDE[0], BOWL_RIM[0], u)),
      Math.round(lerp(BOWL_OUTSIDE[1], BOWL_RIM[1], u)),
      Math.round(lerp(BOWL_OUTSIDE[2], BOWL_RIM[2], u)),
    ];
  }
  const u = smoothstep((c - 0.38) / 0.62);
  return [
    Math.round(lerp(BOWL_RIM[0], BOWL_CORE[0], u)),
    Math.round(lerp(BOWL_RIM[1], BOWL_CORE[1], u)),
    Math.round(lerp(BOWL_RIM[2], BOWL_CORE[2], u)),
  ];
}

export function buildBowlPolyline(
  tip: number,
  half: number,
  aspect: number,
  cxOut: Float32Array,
  cyOut: Float32Array,
  pointCount = BOWL_SEGMENTS
): void {
  const halfAsp = half * aspect;
  const yStart = -0.3;
  const span = tip - yStart;
  const invCount = 1 / (pointCount - 1);
  for (let i = 0; i < pointCount; i++) {
    const yy = yStart + span * (i * invCount);
    const ratio = clamp(1 - yy / tip, 0, 1e6);
    cxOut[i] = halfAsp * Math.pow(ratio, BOWL_EXPONENT);
    cyOut[i] = yy;
  }
}

export function renderBowlPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  aspect: number,
  params: BowlParams,
  cxBuf?: Float32Array,
  cyBuf?: Float32Array
): void {
  const { tip, half, soft } = params;
  const safeSoft = Math.max(soft, 0.001);
  const inv2Soft = 1 / (2 * safeSoft);
  const halfAsp = half * aspect;

  // When tip is at or below the top edge, smoothly render the continuous
  // horizontal-band limit so the glow drops cleanly from the top edge
  // without NaN powers and starts completely pure white at tip = -0.30.
  if (tip <= 0.005) {
    const introFade = smoothstep((tip + 0.3) / 0.06);
    let idx = 0;
    for (let y = 0; y < height; y++) {
      const py = (y + 0.5) / height;
      const sd = py - tip - BOWL_RND;
      const g = (1 - smoothstep((sd + safeSoft) * inv2Soft)) * introFade;
      const [r, gr, b] = bowlColorFromFill(g);
      for (let x = 0; x < width; x++) {
        data[idx++] = r;
        data[idx++] = gr;
        data[idx++] = b;
        data[idx++] = 255;
      }
    }
    return;
  }

  const cx = cxBuf ?? new Float32Array(BOWL_SEGMENTS);
  const cy = cyBuf ?? new Float32Array(BOWL_SEGMENTS);
  buildBowlPolyline(tip, half, aspect, cx, cy, BOWL_SEGMENTS);

  const segCount = BOWL_SEGMENTS - 1;
  const segDx = new Float32Array(segCount);
  const segDy = new Float32Array(segCount);
  const segInvLen2 = new Float32Array(segCount);
  for (let s = 0; s < segCount; s++) {
    const dx = cx[s + 1] - cx[s];
    const dy = cy[s + 1] - cy[s];
    const len2 = dx * dx + dy * dy;
    segDx[s] = dx;
    segDy[s] = dy;
    segInvLen2[s] = len2 > 1e-12 ? 1 / len2 : 0;
  }

  const halfW = Math.ceil(width / 2);

  for (let y = 0; y < height; y++) {
    const py = (y + 0.5) / height;
    const insideY = py < tip;
    const edgeXAtY = insideY ? halfAsp * Math.pow(1 - py / tip, BOWL_EXPONENT) : -1;
    const rowOffset = y * width;

    for (let x = 0; x < halfW; x++) {
      const px = Math.abs((x + 0.5) / width - 0.5) * aspect;
      const inside = insideY && px < edgeXAtY;

      let minD2 = Infinity;
      for (let s = 0; s < segCount; s++) {
        const ax = cx[s];
        const ay = cy[s];
        const dx = segDx[s];
        const dy = segDy[s];
        const invLen2 = segInvLen2[s];
        let t = invLen2 > 0 ? ((px - ax) * dx + (py - ay) * dy) * invLen2 : 0;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const ex = px - (ax + t * dx);
        const ey = py - (ay + t * dy);
        const d2 = ex * ex + ey * ey;
        if (d2 < minD2) minD2 = d2;
      }

      const dist = Math.sqrt(minD2);
      const sd = (inside ? -dist : dist) - BOWL_RND;
      const g = 1 - smoothstep((sd + safeSoft) * inv2Soft);
      const [r, gr, b] = bowlColorFromFill(g);

      const leftIdx = (rowOffset + x) * 4;
      data[leftIdx] = r;
      data[leftIdx + 1] = gr;
      data[leftIdx + 2] = b;
      data[leftIdx + 3] = 255;

      const mirrorX = width - 1 - x;
      if (mirrorX !== x) {
        const rightIdx = (rowOffset + mirrorX) * 4;
        data[rightIdx] = r;
        data[rightIdx + 1] = gr;
        data[rightIdx + 2] = b;
        data[rightIdx + 3] = 255;
      }
    }
  }
}
