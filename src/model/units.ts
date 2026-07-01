// Swappable unit catalogue — the unit types a user can pick when they tap a
// slot. Keys/categories mirror pricing-config.json (the 109 canonical types) so
// pricing can later look each up by `key`. `row` decides which slots a type can
// replace: floor units (base/appliance/tall) vs wall units.

import type { ApplianceType, SlotType } from './types';

export interface UnitType {
  /** pricing-config.json key. */
  key: string;
  label: string;
  /** Which row this lives on. */
  row: 'floor' | 'wall';
  slotType: SlotType;
  applianceType?: ApplianceType;
  defaultWidthMm: number;
  /** Allowed widths offered in the editor. */
  widthsMm: number[];
}

const BASE_WIDTHS = [300, 400, 450, 500, 600, 800, 900, 1000];
const DRAWER_WIDTHS = [400, 500, 600, 800];
const WIDE_WIDTHS = [600, 800, 900, 1000, 1200];
const TOP_WIDTHS = [300, 400, 500, 600, 800, 900, 1000];

export const UNIT_TYPES: UnitType[] = [
  // --- Floor: cupboards ---
  { key: 'SINGLE DOOR', label: 'Single door', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: BASE_WIDTHS },
  { key: 'DOUBLE DOOR', label: 'Double door', row: 'floor', slotType: 'base', defaultWidthMm: 900, widthsMm: WIDE_WIDTHS },
  { key: 'SINGLE DOOR BLIND CORNER', label: 'Corner unit', row: 'floor', slotType: 'corner', defaultWidthMm: 1000, widthsMm: [900, 1000, 1150] },
  // --- Floor: drawers ---
  { key: 'THREE EQUAL DRAW', label: '3 equal drawers', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: DRAWER_WIDTHS },
  { key: 'THREE DRAW ONE SMALL', label: '3 drawers (1 small)', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: DRAWER_WIDTHS },
  { key: 'FOUR DRAW', label: '4 drawers', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: DRAWER_WIDTHS },
  { key: 'POT TWO DRAWER', label: 'Pot drawers (2)', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: DRAWER_WIDTHS },
  { key: 'ONE DRAW ONE DOOR', label: 'Door + drawer', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: BASE_WIDTHS },
  { key: 'OPEN SHELF', label: 'Open shelf', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: BASE_WIDTHS },
  // --- Floor: appliances ---
  { key: 'BUTLER SINK', label: 'Sink (butler)', row: 'floor', slotType: 'appliance', applianceType: 'sink', defaultWidthMm: 900, widthsMm: [600, 800, 900] },
  { key: 'DISHWASHER DOOR', label: 'Dishwasher', row: 'floor', slotType: 'appliance', applianceType: 'dishwasher', defaultWidthMm: 600, widthsMm: [600] },
  { key: 'BIN OR PULL OUT', label: 'Bin / pull-out', row: 'floor', slotType: 'base', defaultWidthMm: 600, widthsMm: [300, 500, 600] },
  { key: 'SPICE PULL OUT', label: 'Spice pull-out', row: 'floor', slotType: 'base', defaultWidthMm: 200, widthsMm: [200, 300] },
  { key: 'TRAY & CHOPPING BOARD', label: 'Chopping board & tray', row: 'floor', slotType: 'base', defaultWidthMm: 200, widthsMm: [200, 300, 400] },
  // --- Floor: tall ---
  { key: 'BUILT IN OVEN', label: 'Oven housing', row: 'floor', slotType: 'tall', applianceType: 'oven', defaultWidthMm: 600, widthsMm: [600] },
  { key: 'FRIDGE', label: 'Fridge unit', row: 'floor', slotType: 'tall', applianceType: 'fridge', defaultWidthMm: 600, widthsMm: [600, 900] },
  { key: 'SINGLE DOOR TALL', label: 'Tall larder', row: 'floor', slotType: 'tall', defaultWidthMm: 600, widthsMm: [600] },
  { key: 'DOUBLE DOOR GROCERY', label: 'Grocery cupboard', row: 'floor', slotType: 'tall', defaultWidthMm: 900, widthsMm: [600, 900] },
  // --- Wall ---
  { key: 'SINGLE DOOR TOP', label: 'Wall: single door', row: 'wall', slotType: 'wall', defaultWidthMm: 600, widthsMm: TOP_WIDTHS },
  { key: 'DOUBLE DOOR TOP', label: 'Wall: double door', row: 'wall', slotType: 'wall', defaultWidthMm: 900, widthsMm: [800, 900, 1000, 1200] },
];

const BY_KEY = new Map(UNIT_TYPES.map((u) => [u.key, u]));

export function unitByKey(key?: string): UnitType | undefined {
  return key ? BY_KEY.get(key) : undefined;
}

/** Row a slot belongs to, for offering compatible swaps. */
export function slotRow(slotType: SlotType): 'floor' | 'wall' {
  return slotType === 'wall' ? 'wall' : 'floor';
}

/** Unit types a given slot can be swapped to (same row). */
export function compatibleUnits(slotType: SlotType): UnitType[] {
  const row = slotRow(slotType);
  return UNIT_TYPES.filter((u) => u.row === row);
}

/** Best-guess catalogue type for a preset slot, so the editor can show it. */
export function inferUnitType(slotType: SlotType, applianceType: ApplianceType | undefined, widthMm: number): UnitType | undefined {
  if (slotType === 'appliance') {
    return UNIT_TYPES.find((u) => u.applianceType === applianceType && u.slotType === 'appliance');
  }
  if (slotType === 'corner') return BY_KEY.get('SINGLE DOOR BLIND CORNER');
  if (slotType === 'tall') {
    if (applianceType === 'oven') return BY_KEY.get('BUILT IN OVEN');
    if (applianceType === 'fridge') return BY_KEY.get('FRIDGE');
    return BY_KEY.get(widthMm >= 800 ? 'DOUBLE DOOR GROCERY' : 'SINGLE DOOR TALL');
  }
  if (slotType === 'wall') return BY_KEY.get(widthMm >= 800 ? 'DOUBLE DOOR TOP' : 'SINGLE DOOR TOP');
  if (slotType === 'base') return BY_KEY.get(widthMm >= 800 ? 'DOUBLE DOOR' : 'SINGLE DOOR');
  return undefined;
}
