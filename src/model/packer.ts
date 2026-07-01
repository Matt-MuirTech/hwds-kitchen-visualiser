// The packer — the ONE pure engine that fills a run. Framework-free and unit-
// tested. Signature is fixed (claude.md):
//
//   fill(runLength, constraints, obstacles, lockedSlots) -> Slot[]
//
// It snaps generated units to real HWDS cabinet widths (biased to 600mm),
// preserves any locked slots the user has pinned, reserves obstacle spans, and
// turns any sub-minimum remainder into a filler panel. The slider (Phase 2),
// auto-design, and per-unit editing (pin a slot → re-fill the rest) all call it.

import {
  CABINET_WIDTHS,
  MIN_CABINET_WIDTH_MM,
  PREFERRED_WIDTH_MM,
  CORNER_LEG_MM,
} from './dimensions';
import type { Obstacle, Slot } from './types';

export interface PackConstraints {
  /** Allowed cabinet widths, ascending. */
  cabinetWidths: number[];
  /** Leftover below this becomes a filler panel. */
  minCabinetWidthMm: number;
  /** Preferred width the packer biases toward (600mm). */
  preferredWidthMm: number;
  /** A corner unit consumes this per leg. */
  cornerLegMm: number;
}

export const defaultConstraints: PackConstraints = {
  cabinetWidths: [...CABINET_WIDTHS],
  minCabinetWidthMm: MIN_CABINET_WIDTH_MM,
  preferredWidthMm: PREFERRED_WIDTH_MM,
  cornerLegMm: CORNER_LEG_MM,
};

/** Largest standard width that is <= target, or undefined if none fits. */
function largestFitting(widths: number[], target: number): number | undefined {
  let best: number | undefined;
  for (const w of widths) if (w <= target && (best === undefined || w > best)) best = w;
  return best;
}

/**
 * Break an available length into standard cabinet widths (biased to the
 * preferred width), followed by a snapped remainder and/or a filler panel.
 * Returns { widths, fillerMm } — widths are standard cabinets, fillerMm > 0 is
 * the leftover panel (below the minimum cabinet width).
 */
export function packWidths(availableMm: number, c: PackConstraints = defaultConstraints): { widths: number[]; fillerMm: number } {
  const widths: number[] = [];
  let remaining = Math.max(0, Math.round(availableMm));

  // Lay in preferred-width units while a whole one plus room to finish remains.
  while (remaining >= c.preferredWidthMm) {
    widths.push(c.preferredWidthMm);
    remaining -= c.preferredWidthMm;
  }
  // Fill what's left with the largest standard widths that fit.
  let guard = 0;
  while (remaining >= c.minCabinetWidthMm && guard++ < 50) {
    const w = largestFitting(c.cabinetWidths, remaining);
    if (w === undefined) break; // no standard width fits (e.g. 450mm gap)
    widths.push(w);
    remaining -= w;
  }
  return { widths, fillerMm: remaining > 0 ? remaining : 0 };
}

let seq = 0;
const nid = (prefix: string) => `${prefix}-${seq++}`;

/**
 * Fill a run of `runLengthMm`, preserving `lockedSlots` (kept in order) and
 * reserving `obstacles`, packing the remaining budget into standard-width base
 * units + a filler. Pure: same inputs → same output (ids aside).
 */
export function fill(
  runLengthMm: number,
  constraints: PackConstraints,
  obstacles: Obstacle[],
  lockedSlots: Slot[],
): Slot[] {
  const lockedWidth = lockedSlots.reduce((a, s) => a + s.widthMm, 0);
  const obstacleWidth = obstacles.reduce((a, o) => a + o.widthMm, 0);
  const available = runLengthMm - lockedWidth - obstacleWidth;

  const { widths, fillerMm } = packWidths(available, constraints);

  const generated: Slot[] = widths.map((w) => ({ id: nid('pk'), type: 'base', widthMm: w, unitKey: 'SINGLE DOOR', label: 'Single door' }));
  if (fillerMm > 0) generated.push({ id: nid('pk'), type: 'filler', widthMm: fillerMm, label: 'Filler panel' });

  // Locked slots keep their order, at the start of the run; generated units fill
  // the rest. (Positional pinning arrives with the plan-view work.)
  return [...lockedSlots, ...generated];
}
