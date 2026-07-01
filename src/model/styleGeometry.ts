// Per-style door geometry, measured off the real HWDS CAD units in
// reference/unit-references/ (see units-manifest.json). These numbers make the
// parametric renderer reproduce each style's real construction at ANY size,
// rather than approximating. All in millimetres.
//
//  inframe (Classic Shaker):  ~32mm face frame, inset doors, furniture legs.
//  modern-inset:              ~16mm face frame, inset doors, kickplate base.
//  modern (modern-shaker):    overlay doors (no face frame), thin gap, kickplate.

import type { Style } from './types';

export interface StyleGeom {
  /** Face-frame stile/rail width around the opening (0 = overlay/no frame). */
  frameMm: number;
  /** Door sits inset within the frame with this reveal gap (framed styles). */
  revealMm: number;
  /** Gap between adjacent overlay doors/drawers (modern). */
  gapMm: number;
  /** Default shaker rail on the door's own panel. */
  panelRailMm: number;
  /** Knob centre offset from the top edge of a door. */
  knobFromTopMm: number;
  /** Knob centre offset from the near vertical edge of a door. */
  knobInsetMm: number;
  /** True when this style shows a visible face frame (inset construction). */
  framed: boolean;
}

export const STYLE_GEOM: Record<Style, StyleGeom> = {
  'classic-shaker': { frameMm: 32, revealMm: 4, gapMm: 3, panelRailMm: 60, knobFromTopMm: 100, knobInsetMm: 55, framed: true },
  'modern-inset': { frameMm: 16, revealMm: 3, gapMm: 3, panelRailMm: 20, knobFromTopMm: 55, knobInsetMm: 45, framed: true },
  modern: { frameMm: 0, revealMm: 0, gapMm: 4, panelRailMm: 12, knobFromTopMm: 55, knobInsetMm: 45, framed: false },
};

/** A door opening wider than this becomes a pair of doors. */
export const DOUBLE_DOOR_ABOVE_MM = 600;

/** How many drawers a drawer unit shows, inferred from its catalogue key. */
export function drawerCount(unitKey?: string): number {
  if (!unitKey) return 0;
  const k = unitKey.toUpperCase();
  if (!/DRAW/.test(k)) return 0;
  if (/FOUR|\b4\b/.test(k)) return 4;
  if (/THREE|\b3\b/.test(k)) return 3;
  if (/POT|TWO|\b2\b/.test(k)) return 2;
  return 3; // sensible default for an unlabelled drawer unit
}
