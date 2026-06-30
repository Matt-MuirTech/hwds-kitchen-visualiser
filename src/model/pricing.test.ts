import { describe, expect, it } from 'vitest';
import { priceKitchen, formatPrice } from './pricing';
import { buildKitchen, defaultFinish } from './presets';
import { rates, styles, handles } from './catalogue';
import type { Finish } from './types';

const finish = (over: Partial<Finish> = {}): Finish => ({ ...defaultFinish(), ...over });

describe('priceKitchen', () => {
  it('modern + none + lip + base colour = base price (+ VAT)', () => {
    const k = buildKitchen('single', 'medium', 'modern', finish({ handle: 'LIP' }));
    const p = priceKitchen(k);
    const base = rates.basePrice.single.medium; // 52000
    expect(p.subtotal).toBe(base);
    expect(p.vat).toBe(Math.round(base * 0.15));
    expect(p.total).toBe(p.subtotal + p.vat);
  });

  it('applies the style multiplier as an uplift line', () => {
    const k = buildKitchen('single', 'medium', 'inframe', finish({ handle: 'LIP' }));
    const p = priceKitchen(k);
    const base = rates.basePrice.single.medium;
    expect(p.subtotal).toBe(Math.round(base * styles.inframe.multiplier));
    expect(p.lines.some((l) => /Inframe/i.test(l.label))).toBe(true);
  });

  it('full oak moves the price more than accents', () => {
    const accents = priceKitchen(
      buildKitchen('lshape', 'large', 'modern', finish({ oak: 'accents', handle: 'LIP' })),
    ).total;
    const full = priceKitchen(
      buildKitchen('lshape', 'large', 'modern', finish({ oak: 'full', handle: 'LIP' })),
    ).total;
    expect(full).toBeGreaterThan(accents);
  });

  it('handle adjustment shows up for non-LIP handles', () => {
    const k = buildKitchen('single', 'small', 'modern', finish({ handle: 'SPACESHIP' }));
    const p = priceKitchen(k);
    const base = rates.basePrice.single.small;
    expect(p.subtotal).toBe(Math.round(base * handles.SPACESHIP.adjustment));
  });

  it('adds island price when an island is selected', () => {
    const without = priceKitchen(buildKitchen('lshape', 'medium', 'modern', finish({ handle: 'LIP' })));
    const withIsland = priceKitchen(
      buildKitchen('lshape', 'medium', 'modern', finish({ handle: 'LIP' }), { size: 'medium' }),
    );
    expect(withIsland.subtotal - without.subtotal).toBe(rates.islandPrice.medium);
  });

  it('breakdown lines always sum to the subtotal', () => {
    const k = buildKitchen('lshape', 'large', 'inframe', finish({ oak: 'full', handle: 'CUP' }));
    const p = priceKitchen(k);
    expect(p.lines.reduce((a, l) => a + l.amount, 0)).toBe(p.subtotal);
    expect(p.subtotal + p.vat).toBe(p.total);
  });
});

describe('formatPrice', () => {
  it('groups thousands with spaces and a rand symbol', () => {
    expect(formatPrice(52000)).toBe('R 52 000');
    expect(formatPrice(1234567)).toBe('R 1 234 567');
  });
});
