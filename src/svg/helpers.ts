// Small pure helpers for the SVG elevation. No React here.

/** Clamp a byte to 0..255. */
const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

/** Parse a #rrggbb hex into [r,g,b]. Falls back to mid-grey. */
function parseHex(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [136, 136, 136];
  const int = parseInt(m[1], 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('');

/** Darken a hex colour by fraction f (0..1). */
export function darken(hex: string, f: number): string {
  const [r, g, b] = parseHex(hex);
  return toHex(r * (1 - f), g * (1 - f), b * (1 - f));
}

/** Lighten a hex colour by fraction f (0..1). */
export function lighten(hex: string, f: number): string {
  const [r, g, b] = parseHex(hex);
  return toHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
}

/** Perceived luminance 0..1 — used to pick readable label colours. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** Readable text colour (black/white) over a given background. */
export function readableOn(hex: string): string {
  return luminance(hex) > 0.6 ? '#1f1f1f' : '#ffffff';
}

// Standard elevation heights, in millimetres (diagrammatic, not exact joinery).
export const ELEVATION = {
  totalHeightMm: 2250,
  plinthMm: 150,
  worktopMm: 40,
  baseCarcassMm: 720, // door height on a base unit
  wallBottomMm: 1410, // floor → underside of wall units
  wallHeightMm: 720,
} as const;
