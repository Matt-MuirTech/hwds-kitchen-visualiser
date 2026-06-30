// The kitchen data model — the SINGLE SOURCE OF TRUTH.
//
// Per claude.md: the SVG drawing and the price are both just VIEWS rendered
// from this model. Phase 1 fills it from fixed presets; Phase 2 fills runs via
// the packer; Phase 3 edits slots and inserts obstacles. The shape below must
// carry all of that so future phases are additive, not rewrites.

/** A single unit in a run. */
export type SlotType =
  | 'base' // base cabinet (floor unit under worktop)
  | 'wall' // wall cabinet (above worktop)
  | 'tall' // full-height unit (larder/oven housing)
  | 'corner' // corner unit — consumes ~900mm per leg
  | 'filler' // leftover panel below minimum cabinet width
  | 'appliance'; // an appliance opening (oven/hob/fridge/dishwasher/sink)

export type ApplianceType =
  | 'oven'
  | 'hob'
  | 'fridge'
  | 'dishwasher'
  | 'sink';

export interface Slot {
  id: string;
  type: SlotType;
  /** Drawn/priced width in millimetres. */
  widthMm: number;
  /** Present only when type === 'appliance'. */
  applianceType?: ApplianceType;
}

/** A window or door on a wall. Unused in Phase 1, but the model carries it so
 *  Phase 3 (layout reflows around obstacles) drops in without a model change. */
export interface Obstacle {
  kind: 'window' | 'door';
  /** Distance from the run's start, in millimetres. */
  positionMm: number;
  widthMm: number;
}

/** Which wall a run sits on — drives elevation ordering and corner joins. */
export type Wall = 'A' | 'B' | 'C' | 'D';

/** A run = an ordered list of slots on one wall + a length budget. */
export interface Run {
  id: string;
  wall: Wall;
  /** The wall length budget in millimetres. */
  lengthMm: number;
  slots: Slot[];
  obstacles: Obstacle[];
}

/** Door style. Also a price tier (see styles.json). */
export type Style = 'shaker' | 'modern' | 'inframe';

/** Oak treatment — the biggest finish price mover. */
export type OakTreatment = 'none' | 'accents' | 'full';

/** Handle silhouette drawn on each door. */
export type HandleType = 'LIP' | 'KNOB' | 'CUP' | 'PULL' | 'SPACESHIP';

export interface Colour {
  name: string;
  hex: string;
}

/** Finish options applied to the whole kitchen. */
export interface Finish {
  colour: Colour;
  handle: HandleType;
  oak: OakTreatment;
}

export type LayoutId = 'single' | 'galley' | 'lshape' | 'ushape' | 'island';
export type Size = 'small' | 'medium' | 'large';

/** A kitchen = a set of runs + the chosen style and finish. */
export interface Kitchen {
  layoutId: LayoutId;
  size: Size;
  runs: Run[];
  style: Style;
  finish: Finish;
  /** Optional island add-on, priced separately (Phase 1). */
  island?: { size: Size };
}
