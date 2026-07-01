// Zone auto-design — builds each run from the Section-9 run sequences
// (docs/Kitchen-Elevation-Layouts.md §9): place the appliance anchors by the
// trade rules, fill the gaps with prep-drawer banks + base units (the packer),
// generate aligned wall units, and label the zone. Pure & deterministic.

import { layouts, type WallPlan } from './catalogue';
import { packWidths, defaultConstraints, type PackConstraints } from './packer';
import { seatDwNextToSink } from './rules';
import { unitByKey } from './units';
import { MIN_WALL_WIDTH_MM } from './dimensions';
import type { Finish, Kitchen, LayoutId, Run, Size, Slot, Style } from './types';

let seq = 0;
const nid = () => `ad-${seq++}`;

type SlotInit = Pick<Slot, 'type' | 'widthMm' | 'unitKey' | 'label' | 'applianceType' | 'shelfKind' | 'glass'>;
const mk = (init: SlotInit): Slot => ({ id: nid(), ...init });

function anchor(key: string, widthMm?: number): Slot {
  const u = unitByKey(key)!;
  return mk({ type: u.slotType, widthMm: widthMm ?? u.defaultWidthMm, unitKey: u.key, label: u.label, applianceType: u.applianceType });
}

const tray = (widthMm: number) => mk({ type: 'base', widthMm, unitKey: 'TRAY & CHOPPING BOARD', label: 'Chopping board & tray' });

/** Handle a packing remainder: a >=200mm gap becomes a chopping-board & tray
 *  unit (the smallest real base unit); anything smaller is absorbed. */
function absorbRemainder(slots: Slot[], fillerMm: number): Slot[] {
  if (fillerMm <= 0) return slots;
  if (fillerMm >= 200) { slots.push(tray(fillerMm)); return slots; }
  // Sub-200: widen the last unit if there is one; otherwise it's too small for
  // any real unit, so leave it as a small gap (never overflow the run).
  if (slots.length) slots[slots.length - 1] = { ...slots[slots.length - 1], widthMm: slots[slots.length - 1].widthMm + fillerMm };
  return slots;
}

/** Fill a length with prep-drawer banks. */
function drawerBank(lengthMm: number): Slot[] {
  const { widths, fillerMm } = packWidths(lengthMm, defaultConstraints);
  return absorbRemainder(widths.map((w) => mk({ type: 'base', widthMm: w, unitKey: 'THREE EQUAL DRAW', label: '3 drawers' })), fillerMm);
}

/** Fill a length with base doors, the last unit a drawer bank (tea & coffee). */
function teaCoffeeFill(lengthMm: number): Slot[] {
  const { widths, fillerMm } = packWidths(lengthMm, defaultConstraints);
  const out = widths.map((w, i) =>
    i === widths.length - 1
      ? mk({ type: 'base', widthMm: w, unitKey: 'THREE EQUAL DRAW', label: '3 drawers' })
      : mk({ type: 'base', widthMm: w, unitKey: 'SINGLE DOOR', label: 'Single door' }),
  );
  return absorbRemainder(out, fillerMm);
}

const W = { sink: 600, dw: 600, bin: 600, oven: 600, spice: 200, grocery: 900, fridge: 600, corner: 900, pantry: 600 };

/** Main wall (§9.1): grocery → prep → stove → spice → prep → sink → DW → bin. */
function buildMainFloor(lengthMm: number): Slot[] {
  let used = W.sink + W.dw; // essentials
  let hasBin = false, hasStove = false, hasGrocery = false;
  if (used + W.bin <= lengthMm) { hasBin = true; used += W.bin; }
  if (used + W.oven + W.spice <= lengthMm) { hasStove = true; used += W.oven + W.spice; }
  if (used + W.grocery <= lengthMm) { hasGrocery = true; used += W.grocery; }
  const leftover = Math.max(0, lengthMm - used);
  const prep = drawerBank(leftover); // pot/prep drawers between the stove and the sink

  const floor: Slot[] = [];
  if (hasGrocery) floor.push(anchor('DOUBLE DOOR GROCERY', W.grocery));
  if (hasStove) { floor.push(anchor('BUILT IN OVEN', W.oven)); floor.push(anchor('SPICE PULL OUT', W.spice)); }
  floor.push(...prep);
  floor.push(anchor('BUTLER SINK', W.sink));
  floor.push(anchor('DISHWASHER DOOR', W.dw));
  if (hasBin) floor.push(anchor('BIN OR PULL OUT', W.bin));
  return floor;
}

/** Return wall (§9.2): corner → fridge → pantry → tea & coffee → drawers. */
function buildReturnFloor(lengthMm: number): Slot[] {
  let used = W.corner + W.fridge;
  let hasPantry = false;
  if (used + W.pantry <= lengthMm) { hasPantry = true; used += W.pantry; }
  const leftover = Math.max(0, lengthMm - used);

  const floor: Slot[] = [anchor('SINGLE DOOR BLIND CORNER', W.corner), anchor('FRIDGE', W.fridge)];
  if (hasPantry) floor.push(anchor('SINGLE DOOR TALL', W.pantry));
  floor.push(...teaCoffeeFill(leftover));
  return floor;
}

/** True for slots that never take a wall cupboard above them (§9). */
function blocksWall(s: Slot): boolean {
  return s.type === 'tall' || s.type === 'corner' || s.applianceType === 'fridge' || s.applianceType === 'oven';
}

const wallConstraints: PackConstraints = {
  cabinetWidths: [400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1200],
  minCabinetWidthMm: MIN_WALL_WIDTH_MM,
  preferredWidthMm: 600,
  cornerLegMm: 900,
};

/** Pack a base-run span into wall cupboards (min 400mm; never a tiny unit). */
function wallCupboards(spanMm: number): Slot[] {
  if (spanMm < MIN_WALL_WIDTH_MM) return [mk({ type: 'spacer', widthMm: spanMm })];
  const { widths, fillerMm } = packWidths(spanMm, wallConstraints);
  const ws = widths.length ? widths.slice() : [spanMm];
  if (fillerMm > 0) ws[ws.length - 1] += fillerMm; // absorb any sub-400 remainder
  return ws.map((w) => mk({ type: 'wall', widthMm: w, unitKey: w > 600 ? 'DOUBLE DOOR TOP' : 'SINGLE DOOR TOP', label: 'Wall cupboard' }));
}

/** Build a wall row aligned to the floor by x-position: cupboards over base
 *  spans (packed, min 400), spacers over tall/fridge/oven/corner and over
 *  `noWallFrom` (where a shelf replaces cupboards, §9.2). */
function wallRowFor(floor: Slot[], noWallFrom = Infinity): Slot[] {
  const out: Slot[] = [];
  let span = 0;
  const flush = () => { if (span > 0) { out.push(...wallCupboards(span)); span = 0; } };
  floor.forEach((s, i) => {
    if (blocksWall(s) || i >= noWallFrom) { flush(); out.push(mk({ type: 'spacer', widthMm: s.widthMm })); }
    else span += s.widthMm;
  });
  flush();
  return out;
}

/** Index where the tea & coffee base run starts (after the last tall/fridge). */
function tcStart(floor: Slot[]): number {
  let start = 0;
  floor.forEach((s, i) => { if (blocksWall(s)) start = i + 1; });
  return start;
}

/** An oak floating shelf spanning the tea & coffee base units (return wall). */
function shelvesForReturn(floor: Slot[]): Slot[] {
  const start = tcStart(floor);
  const span = floor.slice(start).reduce((a, s) => a + s.widthMm, 0);
  if (span < 600) return [];
  const before = floor.slice(0, start).reduce((a, s) => a + s.widthMm, 0);
  // Leading offset is a shelf-row item with no shelfKind → renders as nothing,
  // so it doesn't collide with the wall-row spacers.
  return [mk({ type: 'shelf', widthMm: before }), mk({ type: 'shelf', widthMm: span, shelfKind: 'floating', label: 'Oak floating shelf' })];
}

function zoneFor(role: 'main' | 'return'): string {
  return role === 'main' ? 'Sink & Stove' : 'Fridge & Tea/Coffee';
}

/** Auto-design one wall plan into a Run. */
export function autoDesignRun(plan: WallPlan, layoutId: LayoutId, size: Size): Run {
  const floorRaw = plan.role === 'main' ? buildMainFloor(plan.lengthMm) : buildReturnFloor(plan.lengthMm);
  const floor = plan.role === 'main' ? seatDwNextToSink(floorRaw) : floorRaw;
  const shelves = plan.role === 'return' ? shelvesForReturn(floor) : [];
  // On the return wall, an oak shelf replaces the cupboards above tea & coffee.
  const wall = wallRowFor(floor, plan.role === 'return' && shelves.length ? tcStart(floor) : Infinity);
  return {
    id: `${layoutId}-${size}-${plan.wall}`,
    wall: plan.wall,
    lengthMm: plan.lengthMm,
    slots: [...floor, ...wall, ...shelves],
    obstacles: [],
    zone: zoneFor(plan.role),
  };
}

/** Auto-design a whole kitchen from a layout × size. */
export function autoDesignKitchen(
  layoutId: LayoutId,
  size: Size,
  style: Style,
  finish: Finish,
  island?: { size: Size },
): Kitchen {
  const layout = layouts[layoutId];
  if (!layout) throw new Error(`Unknown layout "${layoutId}".`);
  const preset = layout.sizes[size];
  if (!preset) throw new Error(`Layout "${layoutId}" has no "${size}" plan.`);
  const runs = preset.runs.map((plan) => autoDesignRun(plan, layoutId, size));
  return { layoutId, size, runs, style, finish, ...(island ? { island } : {}) };
}
