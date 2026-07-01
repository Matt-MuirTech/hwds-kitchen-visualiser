// Trade placement rules — deterministic (not AI), from docs/Kitchen-Elevation-
// Layouts.docx §5. Pure predicates + fixers over a run's floor slots, so the
// auto-designer can both CHECK a layout and NUDGE it into compliance. All
// framework-free and unit-tested.

import type { Slot } from './types';

// --- role detection ---------------------------------------------------------
const has = (s: Slot, re: RegExp) => re.test(s.unitKey ?? '') || re.test(s.label ?? '');

export const isSink = (s: Slot) => s.applianceType === 'sink' || has(s, /SINK|BUTLER/i);
export const isDishwasher = (s: Slot) => s.applianceType === 'dishwasher' || has(s, /DISHWASHER|\bDW\b/i);
export const isFridge = (s: Slot) => s.applianceType === 'fridge' || has(s, /FRIDGE/i);
export const isStove = (s: Slot) => s.applianceType === 'oven' || s.applianceType === 'hob' || has(s, /OVEN|STOVE|HOB/i);
export const isBin = (s: Slot) => has(s, /\bBIN\b/i);

// --- predicates -------------------------------------------------------------

/** DW must sit immediately left or right of the sink (never >1 unit away). */
export function dwAdjacentToSink(floor: Slot[]): boolean {
  const sink = floor.findIndex(isSink);
  const dw = floor.findIndex(isDishwasher);
  if (sink === -1 || dw === -1) return true; // rule only applies when both present
  return Math.abs(sink - dw) === 1;
}

const isCorner = (s: Slot) => s?.type === 'corner';

/** Fridge must be at a run end — index 0/last, or next to the corner at the join
 *  (§9.2: "fridge always at the corner end"). Never sandwiched mid-run. */
export function fridgeAtEnd(floor: Slot[]): boolean {
  const fridges = floor.map((s, i) => (isFridge(s) ? i : -1)).filter((i) => i >= 0);
  return fridges.every(
    (i) => i === 0 || i === floor.length - 1 || isCorner(floor[i - 1]) || isCorner(floor[i + 1]),
  );
}

/** The bin lives in a >=600mm unit (pivot/pull-out), never freestanding. */
export function binWidthOk(floor: Slot[], minBinMm = 600): boolean {
  return floor.filter(isBin).every((s) => s.widthMm >= minBinMm);
}

/** Which wall zone a run represents, inferred from what it contains. */
export function inferZone(floor: Slot[]): string {
  if (floor.some(isSink)) return 'Sink & DW';
  if (floor.some(isStove)) return 'Stove / Oven';
  if (floor.some(isFridge)) return 'Fridge / Freezer';
  return 'Cabinetry';
}

/** True where a taller stove/oven upstand (760mm) must be drawn behind a slot. */
export function needsStoveUpstand(slot: Slot): boolean {
  return isStove(slot);
}

// --- fixers -----------------------------------------------------------------

/**
 * Move the dishwasher to sit immediately after the sink if it isn't already
 * adjacent. Deterministic; returns a new array (does not mutate).
 */
export function seatDwNextToSink(floor: Slot[]): Slot[] {
  if (dwAdjacentToSink(floor)) return floor;
  const dwIndex = floor.findIndex(isDishwasher);
  const sink = floor.findIndex(isSink);
  if (dwIndex === -1 || sink === -1) return floor;
  const out = floor.slice();
  const [dw] = out.splice(dwIndex, 1);
  const sinkAfter = out.findIndex(isSink);
  out.splice(sinkAfter + 1, 0, dw);
  return out;
}

/** Collect all violated rules for a floor run (empty = compliant). */
export function ruleViolations(floor: Slot[]): string[] {
  const v: string[] = [];
  if (!dwAdjacentToSink(floor)) v.push('DW not adjacent to sink');
  if (!fridgeAtEnd(floor)) v.push('Fridge not at end of run');
  if (!binWidthOk(floor)) v.push('Bin unit under 600mm');
  return v;
}
