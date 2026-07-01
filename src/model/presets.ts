// Presets — build a Kitchen (the source-of-truth model) from a fixed layout ×
// size definition. A preset is a PRE-FILLED model: Phase 1 fills runs from the
// catalogue; Phase 2 will fill them via the packer instead. Either way the SVG
// and price render from the Kitchen this returns, so swapping the fill strategy
// later touches nothing downstream.

import { layouts } from './catalogue';
import { inferUnitType } from './units';
import type {
  Finish,
  Kitchen,
  LayoutId,
  Run,
  Size,
  Slot,
  Style,
} from './types';

/** Default finish used when the user hasn't picked yet. */
export function defaultFinish(): Finish {
  return {
    colour: { name: 'Chalk White', hex: '#F2EFE9' },
    handle: 'PULL',
    railSize: 20,
  };
}

/**
 * Hydrate the fixed preset for `layoutId` × `size` into a Kitchen model,
 * stamping deterministic slot ids. Throws if the preset is absent.
 */
export function buildKitchen(
  layoutId: LayoutId,
  size: Size,
  style: Style,
  finish: Finish,
  island?: { size: Size },
): Kitchen {
  const layout = layouts[layoutId];
  if (!layout) {
    throw new Error(`Unknown layout "${layoutId}" — not in catalogue.`);
  }
  const preset = layout.sizes[size];
  if (!preset) {
    throw new Error(`Layout "${layoutId}" has no "${size}" preset.`);
  }

  const runs: Run[] = preset.runs.map((rawRun) => {
    const slots: Slot[] = rawRun.slots.map((s, i) => {
      const ut = inferUnitType(s.type, s.applianceType, s.widthMm);
      return {
        id: `${layoutId}-${size}-${rawRun.wall}-${i}`,
        type: s.type,
        widthMm: s.widthMm,
        ...(s.applianceType ? { applianceType: s.applianceType } : {}),
        ...(ut ? { unitKey: ut.key, label: ut.label } : {}),
      };
    });
    return {
      id: `${layoutId}-${size}-${rawRun.wall}`,
      wall: rawRun.wall,
      lengthMm: rawRun.lengthMm,
      slots,
      obstacles: [], // Phase 3 populates these
    };
  });

  return { layoutId, size, runs, style, finish, ...(island ? { island } : {}) };
}

/** Floor-row slots (everything drawn on the floor — not wall units). */
export function floorSlots(run: Run): Slot[] {
  return run.slots.filter((s) => s.type !== 'wall');
}

/** Wall-row slots (the units above the worktop). */
export function wallSlots(run: Run): Slot[] {
  return run.slots.filter((s) => s.type === 'wall');
}
