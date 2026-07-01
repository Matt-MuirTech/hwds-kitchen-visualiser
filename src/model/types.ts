// The kitchen data model — the SINGLE SOURCE OF TRUTH.
//
// Per claude.md: the SVG drawing and the price are both just VIEWS rendered
// from this model. The auto-packer fills runs with slots; the user can tap a
// slot to override it. The shape below carries everything those features need.

/** A single unit in a run. */
export type SlotType =
  | 'base' // base cabinet (floor unit under worktop)
  | 'wall' // wall cabinet (above worktop)
  | 'tall' // full-height unit (larder/oven housing/grocery)
  | 'corner' // corner unit — consumes ~900mm per leg
  | 'filler' // leftover panel below minimum cabinet width
  | 'endpanel' // decorative end/return panel at a run terminus
  | 'shelf' // open shelf accessory (floating / bracket), 500mm above counter
  | 'spacer' // invisible wall-row spacer (keeps wall units aligned over the base run)
  | 'appliance'; // an appliance opening (oven/hob/fridge/dishwasher/sink)

export type ApplianceType = 'oven' | 'hob' | 'fridge' | 'dishwasher' | 'sink' | 'wm' | 'td' | 'microwave';

/** Metal finish for appliances and tapware. */
export type MetalFinish = 'black' | 'silver' | 'grey';

export interface Slot {
  id: string;
  type: SlotType;
  /** Drawn/priced width in millimetres. */
  widthMm: number;
  /** Catalogue type key (pricing-config.json), e.g. "SINGLE DOOR", "THREE EQUAL DRAW". */
  unitKey?: string;
  /** Human label for the unit, shown in the tap-to-edit popup. */
  label?: string;
  /** Present only when type === 'appliance'. */
  applianceType?: ApplianceType;
  /** Per-unit oak ACCENT: this unit's door/drawer fronts are oak on an
   *  otherwise-painted kitchen. (Whole-unit oak is the 'Oak' colour instead.) */
  oakFronts?: boolean;
  /** Wall cupboards only: glass front. Selecting glass forces rail >= 40mm. */
  glass?: 'plain' | 'reeded';
  /** Shelf slots only: mounting style. */
  shelfKind?: 'floating' | 'bracket';
}

/** A window or door on a wall. Carried now so layout-reflow drops in later. */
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
  /** Named elevation zone set by the auto-designer (Sink & DW, Stove / Oven…). */
  zone?: string;
}

/** Door style. Also a price tier / range (see styles.json + pricing-config). */
export type Style = 'classic-shaker' | 'modern-inset' | 'modern';

/** Shaker rail (stile/rail) width in mm — a whole-kitchen choice. */
export type RailSize = 60 | 40 | 30 | 20 | 12;

/** Handle silhouette drawn on each door. */
export type HandleType = 'LIP' | 'KNOB' | 'CUP' | 'PULL' | 'SPACESHIP';

export interface Colour {
  name: string;
  hex: string;
  /** When true this colour IS oak — the whole unit is solid oak (carcass +
   *  doors + drawers), not a paint. */
  isOak?: boolean;
}

/** Finish options applied to the whole kitchen. */
export interface Finish {
  colour: Colour;
  handle: HandleType;
  railSize: RailSize;
  /** Metal finish of the appliances (oven/fridge/DW…). */
  applianceColour: MetalFinish;
  /** Metal finish of tapware and accessories. */
  tapColour: MetalFinish;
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
  /** Optional island add-on, priced separately. */
  island?: { size: Size };
}
