// Typed access to the JSON catalogue (data/*.json).
//
// Keeping the data as JSON and the typing in one place means rates/colours can
// change without touching code, and the rest of the app consumes strongly-typed
// values. Pricing stays pure and unit-testable.

import layoutsRaw from '../data/layouts.json';
import ratesRaw from '../data/rates.json';
import stylesRaw from '../data/styles.json';
import coloursRaw from '../data/colours.json';
import handlesRaw from '../data/handles.json';
import type {
  Colour,
  HandleType,
  LayoutId,
  Size,
  Style,
  Wall,
} from './types';

/** A wall plan the auto-designer consumes (see src/data/layouts.json). */
export interface WallPlan {
  wall: Wall;
  role: 'main' | 'return';
  externalWall: boolean;
  lengthMm: number;
}
interface RawSizePreset {
  runs: WallPlan[];
}
interface RawLayout {
  name: string;
  description: string;
  sizes: Record<Size, RawSizePreset>;
}

export const layouts = layoutsRaw.layouts as Record<string, RawLayout>;

/** Layout ids actually present in the catalogue (Phase 1: single + lshape). */
export const availableLayoutIds = Object.keys(layouts) as LayoutId[];

export const sizes: Size[] = ['small', 'medium', 'large'];

export interface StyleInfo {
  name: string;
  multiplier: number;
  frameMm: number;
  defaultRail: number;
  baseType: 'legs' | 'base';
  baseHeightMm: number;
  description: string;
  feature: string;
}
export const styles = stylesRaw.styles as Record<Style, StyleInfo>;
export const styleIds = Object.keys(styles) as Style[];
export const railSizes = stylesRaw.railSizes as number[];

export interface HandleInfo {
  name: string;
  adjustment: number;
  description: string;
}
export const handles = handlesRaw.handles as Record<HandleType, HandleInfo>;
export const handleIds = Object.keys(handles) as HandleType[];

interface RawColour extends Colour {
  colourAdjustment: number;
}
export const colours = coloursRaw.colours as RawColour[];
export const oakColour = colours.find((c) => c.isOak) as RawColour | undefined;
export const paintColours = colours.filter((c) => !c.isOak);

export const rates = ratesRaw as {
  currency: string;
  vatRate: number;
  basePrice: Record<LayoutId, Record<Size, number>>;
  islandPrice: Record<Size, number>;
  worktop: { ratePerM2: number; depthM: number };
  handlesAllowance: Record<Size, number>;
  installRate: { fraction: number };
  applianceAllowance: Record<Size, number>;
  extras: { glass: number; shelf: number; oakAccent: number };
};

/** Convenience: look up the price-adjustment for a colour by name. */
export function colourAdjustment(name: string): number {
  return colours.find((c) => c.name === name)?.colourAdjustment ?? 1.0;
}
