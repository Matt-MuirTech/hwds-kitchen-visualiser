// Pricing — PURE functions, no React/SVG, fully unit-testable.
//
// Interim model (until Matt fills the 109-type basePrice/elasticity in
// pricing-config.json, which swaps in behind this same PriceBreakdown shape):
//
//   cabinetry = basePrice[layout][size] × styleMultiplier × colourAdj × handleAdj
//   + worktop  (Teramo stone: run area m² × ratePerM2)
//   + handles allowance
//   + assembly/install (fraction of cabinetry)
//   + island (if selected)
//
// "Oak" is a colour (its colourAdj carries the oak uplift) — NOT a separate
// multiplier. VAT (15%) is added as its own line.

import { colourAdjustment, handles, rates, styles } from './catalogue';
import type { Kitchen, Run } from './types';

export interface PriceLine {
  label: string;
  /** Amount in ZAR ex-VAT, rounded to the rand. */
  amount: number;
}

export interface PriceBreakdown {
  currency: string;
  lines: PriceLine[];
  subtotal: number;
  vatRate: number;
  vat: number;
  total: number;
}

const round = (n: number) => Math.round(n);

/** Total worktop run length in metres (base + appliance + tall + corner span). */
function worktopLengthM(runs: Run[]): number {
  return runs.reduce((a, r) => a + r.lengthMm, 0) / 1000;
}

/** Compute the indicative "from" price for a configured kitchen. */
export function priceKitchen(kitchen: Kitchen): PriceBreakdown {
  const { layoutId, size, style, finish, island, runs } = kitchen;

  const base = rates.basePrice[layoutId]?.[size];
  if (base == null) throw new Error(`No base price for ${layoutId} / ${size}.`);

  const styleMult = styles[style].multiplier;
  const handleAdj = handles[finish.handle].adjustment;
  const colourAdj = colourAdjustment(finish.colour.name);
  const cabinetry = base * styleMult * colourAdj * handleAdj;

  const lines: PriceLine[] = [{ label: 'Cabinetry (base)', amount: round(base) }];

  const afterStyle = base * styleMult;
  if (styleMult !== 1) {
    lines.push({ label: `${styles[style].name} range`, amount: round(afterStyle - base) });
  }
  const afterColour = afterStyle * colourAdj;
  if (colourAdj !== 1) {
    lines.push({ label: `${finish.colour.name} finish`, amount: round(afterColour - afterStyle) });
  }
  const afterHandle = afterColour * handleAdj;
  if (handleAdj !== 1) {
    lines.push({ label: `${handles[finish.handle].name} handles`, amount: round(afterHandle - afterColour) });
  }
  // Reconcile rounding so the cabinetry lines sum exactly to `cabinetry`.
  const drift = round(cabinetry) - lines.reduce((a, l) => a + l.amount, 0);
  if (drift !== 0) lines[0] = { ...lines[0], amount: lines[0].amount + drift };

  // Worktop — Teramo Quartz stone, area = run length × depth.
  const areaM2 = worktopLengthM(runs) * rates.worktop.depthM;
  lines.push({ label: 'Worktop (Teramo Quartz)', amount: round(areaM2 * rates.worktop.ratePerM2) });

  // Handles allowance (hardware) + assembly/install.
  lines.push({ label: 'Handles', amount: round(rates.handlesAllowance[size]) });
  lines.push({ label: 'Assembly & install', amount: round(cabinetry * rates.installRate.fraction) });

  // Appliance allowance + accessory extras that track the drawn kitchen.
  lines.push({ label: 'Appliance allowance', amount: round(rates.applianceAllowance[size]) });
  const all = runs.flatMap((r) => r.slots);
  const glassN = all.filter((s) => s.glass).length;
  const shelfN = all.filter((s) => s.type === 'shelf' && s.shelfKind).length;
  const oakAccentN = all.filter((s) => s.oakFronts).length;
  if (glassN) lines.push({ label: `Glass fronts (${glassN})`, amount: round(glassN * rates.extras.glass) });
  if (shelfN) lines.push({ label: `Oak shelves (${shelfN})`, amount: round(shelfN * rates.extras.shelf) });
  if (oakAccentN) lines.push({ label: `Oak accents (${oakAccentN})`, amount: round(oakAccentN * rates.extras.oakAccent) });

  if (island) {
    lines.push({ label: `Island (${island.size})`, amount: round(rates.islandPrice[island.size]) });
  }

  const subtotal = lines.reduce((a, l) => a + l.amount, 0);
  const vat = round(subtotal * rates.vatRate);
  const total = subtotal + vat;

  return { currency: rates.currency, lines, subtotal, vatRate: rates.vatRate, vat, total };
}

/** Format a rand amount for display, e.g. 52000 -> "R 52 000". */
export function formatPrice(amount: number, currency = 'ZAR'): string {
  const symbol = currency === 'ZAR' ? 'R' : currency + ' ';
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${symbol} ${grouped}`;
}
