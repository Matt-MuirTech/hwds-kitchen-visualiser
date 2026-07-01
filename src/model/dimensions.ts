// Real HWDS dimensions — encoded as MODEL CONSTANTS so the SVG elevation reads
// like an actual Holly Wood Design Studio drawing sheet. Every number here comes
// from docs/Kitchen-Elevation-Layouts.docx (15+ real project PDFs), not industry
// standards. All values are millimetres, measured from the floor unless noted.
//
// The drawing derives every y-band from these; change a number here and the
// elevation updates everywhere.

export const DIM = {
  // Vertical (from floor)
  counterSurfaceMm: 890, // top of the stone (870 base cabinet + 20 stone)
  stoneTopMm: 20, // stone worktop thickness
  baseCabinetMm: 870, // floor → top of base carcass (includes kickplate)
  kickplateMm: 100, // toe kick; becomes bun feet for Shaker + French Cornice
  baseDoorMm: 770, // base door height (baseCabinet − kickplate)

  // Wall units
  wallUnitHeightMm: 740, // 700–760 range
  wallUnitBottomMm: 1450, // bottom of wall unit above the floor (≈560 above counter)
  wallUnitDepthMm: 320, // 300–350

  // Tall units
  tallUnitHeightMm: 2100, // fills full height; wall units line up with this top

  // Upstands (splashback)
  upstandStandardMm: 100, // along all base walls
  upstandStoveMm: 760, // ALWAYS taller behind the stove/oven

  // Depths (plan, for future plan view / island)
  baseDepthMm: 560,
  islandBaseDepthMm: 450,

  // Island
  islandOverhangMm: 300, // 250–350 seating-side knee clearance
  // seating side counter stays at counterSurface (not bar height)

  // Shelves (floating / bracket) — top of shelf sits this far above the counter
  shelfAboveCounterMm: 500,
  shelfThicknessMm: 40,

  // Drawing frame
  ceilingMm: 2200, // top of the drawing area (just above the 2100 tall units)
} as const;

/** Minimum widths (mm): a wall cupboard is never narrower than a 400 single
 *  door; the narrowest base unit is a 200mm chopping-board & tray unit. */
export const MIN_WALL_WIDTH_MM = 400;
export const MIN_BASE_WIDTH_MM = 200;

/** Minimum shaker rail when a glass front is chosen (business rule). */
export const GLASS_MIN_RAIL_MM = 40;

// Standard HWDS cabinet widths (from real drawings). 600 is most common — the
// packer biases toward it. Anything below `minCabinetWidthMm` becomes a filler.
export const CABINET_WIDTHS = [
  500, 550, 570, 600, 640, 650, 700, 750, 800, 850, 900, 950, 1000, 1100, 1200,
] as const;

export const MIN_CABINET_WIDTH_MM = 300;
export const PREFERRED_WIDTH_MM = 600; // bias
export const CORNER_LEG_MM = 900; // a corner unit consumes ~900mm per leg
export const BIN_WIDTH_MM = 600; // pivot/pull-out bin lives in a 600mm unit

/** Snap an arbitrary width to the nearest standard cabinet width. */
export function snapWidth(targetMm: number): number {
  return CABINET_WIDTHS.reduce((best, w) =>
    Math.abs(w - targetMm) < Math.abs(best - targetMm) ? w : best,
  CABINET_WIDTHS[0]);
}

/** Bun feet replace the kickplate for this style (traditional look). */
export function usesBunFeet(styleId: string): boolean {
  return styleId === 'shaker-french-cornice';
}

/** A cornice sits on top of wall units for this style. */
export function usesCornice(styleId: string): boolean {
  return styleId === 'shaker-french-cornice';
}
