export const DEFAULT_FONT_SCALE = 100;
export const FONT_SCALE_STEP = 10;
export const FONT_SCALE_MIN = 70;
export const FONT_SCALE_MAX = 200;

export function normalizeFontScale(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return DEFAULT_FONT_SCALE;
  const stepped = Math.round(numeric / FONT_SCALE_STEP) * FONT_SCALE_STEP;
  return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, stepped));
}

export function adjustFontScale(current, direction) {
  return normalizeFontScale(normalizeFontScale(current) + direction * FONT_SCALE_STEP);
}
