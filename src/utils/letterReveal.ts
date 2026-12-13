import { clamp, lerp, type RGB } from './bowlEngine';

export const INK_RGB: RGB = [43, 9, 18]; // #2b0912 deep oxblood ink
export const ACCENT_HL_RGB: RGB = [225, 29, 72]; // #e11d48 crimsonAccent
export const REVEAL_ACCENT_RGB: RGB = [190, 18, 60]; // #be123c crimsonLight
export const WHITE_RGB: RGB = [255, 255, 255]; // #ffffff
export const DARK_GHOST_RGB: RGB = [138, 86, 98]; // #8a5662 muted maroon ghost
export const DARK_ACCENT_RGB: RGB = [251, 146, 168]; // #fb92a8 luminous rose accent

export interface RevealPalette {
  final: RGB;
  accent: RGB;
  ghost: RGB;
  hlFinal?: RGB;
}

export interface LetterStyle {
  opacity: number;
  r: number;
  g: number;
  b: number;
  blur: number;
}

export interface RevealCharNode {
  el: HTMLSpanElement;
  hl: boolean;
  lastState: number;
}

export function computeLetterLocalProgress(
  p: number,
  index: number,
  total: number,
  spread: number
): number {
  if (total <= 0) return 0;
  return clamp((p * (1 + spread) - index / total) / spread, 0, 1);
}

export function computeLetterStyle(
  t: number,
  palette: RevealPalette,
  isHighlight = false
): LetterStyle {
  const clamped = clamp(t, 0, 1);
  const { final, accent, ghost, hlFinal = ACCENT_HL_RGB } = palette;
  const endColor = isHighlight ? hlFinal : final;

  if (clamped <= 0) {
    return {
      opacity: 0,
      r: ghost[0],
      g: ghost[1],
      b: ghost[2],
      blur: 8,
    };
  }

  if (clamped <= 0.35) {
    const u = clamped / 0.35;
    return {
      opacity: u,
      r: ghost[0],
      g: ghost[1],
      b: ghost[2],
      blur: lerp(8, 1.5, u),
    };
  }

  if (clamped <= 0.7) {
    const u = (clamped - 0.35) / 0.35;
    return {
      opacity: 1,
      r: Math.round(lerp(ghost[0], accent[0], u)),
      g: Math.round(lerp(ghost[1], accent[1], u)),
      b: Math.round(lerp(ghost[2], accent[2], u)),
      blur: lerp(1.5, 0, u),
    };
  }

  const u = (clamped - 0.7) / 0.3;
  return {
    opacity: 1,
    r: Math.round(lerp(accent[0], endColor[0], u)),
    g: Math.round(lerp(accent[1], endColor[1], u)),
    b: Math.round(lerp(accent[2], endColor[2], u)),
    blur: 0,
  };
}

export function splitElementChars(root: HTMLElement): RevealCharNode[] {
  const chars: RevealCharNode[] = [];

  const walk = (node: Node, insideHl: boolean): Node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      const frag = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const wordSpan = document.createElement('span');
          wordSpan.className = 'w';
          for (const ch of part) {
            const charSpan = document.createElement('span');
            charSpan.className = 'ch';
            charSpan.textContent = ch;
            wordSpan.appendChild(charSpan);
            chars.push({ el: charSpan, hl: insideHl, lastState: -1 });
          }
          frag.appendChild(wordSpan);
        }
      }
      return frag;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (el.tagName === 'BR') {
        return el.cloneNode(false);
      }
      const nextHl = insideHl || el.classList.contains('hl');
      const clone = el.cloneNode(false) as HTMLElement;
      const children = Array.from(el.childNodes);
      for (const child of children) {
        clone.appendChild(walk(child, nextHl));
      }
      return clone;
    }

    return node.cloneNode(true);
  };

  const originalChildren = Array.from(root.childNodes);
  const rebuilt = document.createDocumentFragment();
  for (const child of originalChildren) {
    rebuilt.appendChild(walk(child, false));
  }
  root.textContent = '';
  root.appendChild(rebuilt);

  return chars;
}

export function paintChars(
  chars: RevealCharNode[],
  p: number,
  spread: number,
  palette: RevealPalette
): void {
  const n = chars.length;
  for (let i = 0; i < n; i++) {
    const item = chars[i];
    const t = computeLetterLocalProgress(p, i, n, spread);
    // Skip redundant DOM writes for fully hidden or fully revealed letters
    if (t === item.lastState && (t === 0 || t === 1)) {
      continue;
    }
    item.lastState = t;
    const st = computeLetterStyle(t, palette, item.hl);
    item.el.style.color = `rgba(${st.r},${st.g},${st.b},${st.opacity.toFixed(3)})`;
    item.el.style.filter = '';
  }
}
