// Pricing — PURE functions, no React/SVG, fully unit-testable.
//
// Phase 1 is a preset LOOKUP (Phase-1-Spec §5):
//   price = basePrice[layout][size]
//         × styleMultiplier × oakMultiplier × handleAdjustment × colourAdjustment
//         + islandPrice[size] (if island selected)
//
// Phase 2 swaps this implementation for the cabinet-packing engine + real unit
// prices behind the SAME PriceBreakdown shape, so the estimate UI is unchanged.

import {
  colourAdjustment,
  handles,
  rates,
  styles,
} from './catalogue';
import type { Kitchen } from './types';

export interface PriceLine {
  label: string;
  /** Amount in ZAR ex-VAT, rounded to the rand. */
  amount: number;
}

export interface PriceBreakdown {
  currency: string;
  lines: PriceLine[];
  /** Subtotal of all lines, ex-VAT. */
  subtotal: number;
  vatRate: number;
  vat: number;
  /** subtotal + vat, the headline "from" price. */
  total: number;
}

const round = (n: number) => Math.round(n);

/**
 * Compute the indicative "from" price for a configured kitchen.
 * The returned breakdown is honest (each uplift shown) and sums to `total`.
 */
export function priceKitchen(kitchen: Kitchen): PriceBreakdown {
  const { layoutId, size, style, finish, island } = kitchen;

  const base = rates.basePrice[layoutId]?.[size];
  if (base == null) {
    throw new Error(`No base price for ${layoutId} / ${size}.`);
  }

  const styleMult = styles[style].multiplier;
  const oakMult = rates.oakMultiplier[finish.oak];
  const handleAdj = handles[finish.handle].adjustment;
  const colourAdj = colourAdjustment(finish.colour.name);

  // Cabinetry total after all multipliers.
  const cabinetry = base * styleMult * oakMult * handleAdj * colourAdj;

  // Build an itemised, honest breakdown: base, then each uplift as its delta.
  const lines: PriceLine[] = [{ label: 'Cabinetry (base)', amount: round(base) }];

  const afterStyle = base * styleMult;
  if (styleMult !== 1) {
    lines.push({
      label: `${styles[style].name} style`,
      amount: round(afterStyle - base),
    });
  }

  const afterOak = afterStyle * oakMult;
  if (oakMult !== 1) {
    lines.push({ label: oakLabel(finish.oak), amount: round(afterOak - afterStyle) });
  }

  const afterHandle = afterOak * handleAdj;
  if (handleAdj !== 1) {
    lines.push({
      label: `${handles[finish.handle].name} handles`,
      amount: round(afterHandle - afterOak),
    });
  }

  const afterColour = afterHandle * colourAdj;
  if (colourAdj !== 1) {
    lines.push({ label: `${finish.colour.name} finish`, amount: round(afterColour - afterHandle) });
  }

  // Reconcile any rounding drift so the lines sum exactly to the cabinetry total.
  const linesSoFar = lines.reduce((a, l) => a + l.amount, 0);
  const drift = round(cabinetry) - linesSoFar;
  if (drift !== 0) {
    lines[0] = { ...lines[0], amount: lines[0].amount + drift };
  }

  if (island) {
    const islandAmt = rates.islandPrice[island.size];
    lines.push({ label: `Island (${island.size})`, amount: round(islandAmt) });
  }

  const subtotal = lines.reduce((a, l) => a + l.amount, 0);
  const vat = round(subtotal * rates.vatRate);
  const total = subtotal + vat;

  return {
    currency: rates.currency,
    lines,
    subtotal,
    vatRate: rates.vatRate,
    vat,
    total,
  };
}

function oakLabel(oak: Kitchen['finish']['oak']): string {
  switch (oak) {
    case 'accents':
      return 'Oak accents';
    case 'full':
      return 'Full oak fronts';
    default:
      return 'Oak treatment';
  }
}

/** Format a rand amount for display, e.g. 52000 -> "R 52 000". */
export function formatPrice(amount: number, currency = 'ZAR'): string {
  const symbol = currency === 'ZAR' ? 'R' : currency + ' ';
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${symbol} ${grouped}`;
}
