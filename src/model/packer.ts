// The packer — the ONE engine that will power everything in Phase 2+.
//
// Per claude.md this is a single pure function that re-fills a run from its
// length + constraints + obstacles + any locked slots. The SAME function powers
// the slider (re-fill on length change), auto-design (run across all runs),
// per-unit editing (fill around locked slots) and windows/doors (obstacles).
//
// Phase 1 uses FIXED PRESETS and never calls this — but the signature is locked
// NOW so the Phase 2 engine drops in behind this exact interface with no UI or
// model change. It must stay framework-free (no React, no SVG) and unit-tested.

import type { Obstacle, Slot } from './types';

/** Trade rules fed to the packer (deterministic — not AI). */
export interface PackConstraints {
  /** Allowed cabinet widths in mm, e.g. [300,400,450,500,600,800,1000]. */
  cabinetWidths: number[];
  /** Leftover below this becomes a filler panel. */
  minCabinetWidthMm: number;
  /** A corner unit consumes this per leg. */
  cornerLegMm: number;
}

/**
 * Re-fill a run to best use `runLengthMm`, honouring constraints, obstacles and
 * any locked slots that must be preserved in place.
 *
 * STUB for Phase 1 — intentionally throws. Implement in Phase 2.
 */
export function fill(
  _runLengthMm: number,
  _constraints: PackConstraints,
  _obstacles: Obstacle[],
  _lockedSlots: Slot[],
): Slot[] {
  throw new Error(
    'packer.fill() is a Phase 2 feature — Phase 1 uses fixed presets. ' +
      'See claude.md (build phasing).',
  );
}
