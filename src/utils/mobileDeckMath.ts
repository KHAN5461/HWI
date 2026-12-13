/**
 * Pure math helpers for mobile horizontal snap-scroll card decks
 * (Chapter Events carousel & Core Team mobile gallery).
 */

export function clampDeckIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.round(index)));
}

export function computeSnapIndexFromScroll(
  scrollLeft: number,
  itemStridePx: number,
  count: number
): number {
  if (count <= 1 || itemStridePx <= 0) return 0;
  const raw = scrollLeft / itemStridePx;
  return clampDeckIndex(raw, count);
}

export function computeNextDeckIndex(
  current: number,
  delta: -1 | 1,
  count: number
): number {
  return clampDeckIndex(current + delta, count);
}

export function formatDeckCounter(index: number, count: number): string {
  const safeCount = Math.max(1, count);
  const safeIdx = clampDeckIndex(index, safeCount) + 1;
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(safeIdx)} / ${pad(safeCount)}`;
}
