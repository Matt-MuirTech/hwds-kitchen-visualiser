// Presets — build a Kitchen (the source-of-truth model) from a fixed layout ×
// size definition. A preset is a PRE-FILLED model: Phase 1 fills runs from the
// catalogue; Phase 2 will fill them via the packer instead. Either way the SVG
// and price render from the Kitchen this returns, so swapping the fill strategy
// later touches nothing downstream.

import { autoDesignKitchen } from './autoDesign';
import type { Finish, Kitchen, LayoutId, Run, Size, Slot, Style } from './types';

/** Default finish used when the user hasn't picked yet. */
export function defaultFinish(): Finish {
  return {
    colour: { name: 'White', hex: '#eeeeee' },
    handle: 'PULL',
    railSize: 20,
    applianceColour: 'silver',
    tapColour: 'silver',
  };
}

/**
 * Build a Kitchen for `layoutId` × `size`. Delegates to the zone auto-designer
 * (autoDesign.ts), which places appliances by the Section-9 run sequences and
 * packs the rest. Same signature as before, so the wizard/estimate are unchanged.
 */
export function buildKitchen(
  layoutId: LayoutId,
  size: Size,
  style: Style,
  finish: Finish,
  island?: { size: Size },
): Kitchen {
  return autoDesignKitchen(layoutId, size, style, finish, island);
}

/** Floor-row slots (drawn on the floor — not wall units, shelves or spacers). */
export function floorSlots(run: Run): Slot[] {
  return run.slots.filter((s) => s.type !== 'wall' && s.type !== 'shelf' && s.type !== 'spacer');
}

/** Wall-row slots (cupboards + invisible spacers that keep them aligned). */
export function wallSlots(run: Run): Slot[] {
  return run.slots.filter((s) => s.type === 'wall' || s.type === 'spacer');
}

/** Open shelves (drawn at a fixed height above the counter). */
export function shelfSlots(run: Run): Slot[] {
  return run.slots.filter((s) => s.type === 'shelf');
}
