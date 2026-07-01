import { describe, expect, it } from 'vitest';
import { priceKitchen, formatPrice } from './pricing';
import { buildKitchen, defaultFinish } from './presets';
import { rates, oakColour } from './catalogue';
import type { Finish } from './types';

const finish = (over: Partial<Finish> = {}): Finish => ({ ...defaultFinish(), ...over });

describe('priceKitchen', () => {
  it('includes cabinetry, worktop, handles and install lines', () => {
    const p = priceKitchen(buildKitchen('single', 'medium', 'modern', finish({ handle: 'LIP' })));
    const labels = p.lines.map((l) => l.label).join('|');
    expect(labels).toMatch(/Cabinetry/);
    expect(labels).toMatch(/Worktop/);
    expect(labels).toMatch(/Handles/);
    expect(labels).toMatch(/install/i);
    expect(p.subtotal + p.vat).toBe(p.total);
  });

  it('a higher range (Classic Shaker) costs more than Modern, same kitchen', () => {
    const modern = priceKitchen(buildKitchen('single', 'medium', 'modern', finish({ handle: 'LIP' }))).total;
    const shaker = priceKitchen(buildKitchen('single', 'medium', 'classic-shaker', finish({ handle: 'LIP' }))).total;
    expect(shaker).toBeGreaterThan(modern);
  });

  it('the Oak colour costs more than a paint colour', () => {
    expect(oakColour).toBeTruthy();
    const paint = priceKitchen(buildKitchen('lshape', 'large', 'modern', finish({ handle: 'LIP' }))).total;
    const oak = priceKitchen(buildKitchen('lshape', 'large', 'modern', finish({ handle: 'LIP', colour: oakColour! }))).total;
    expect(oak).toBeGreaterThan(paint);
  });

  it('a fancier handle costs more than the lip handle', () => {
    const lip = priceKitchen(buildKitchen('single', 'small', 'modern', finish({ handle: 'LIP' }))).total;
    const spaceship = priceKitchen(buildKitchen('single', 'small', 'modern', finish({ handle: 'SPACESHIP' }))).total;
    expect(spaceship).toBeGreaterThan(lip);
  });

  it('adds island price when an island is selected', () => {
    const without = priceKitchen(buildKitchen('lshape', 'medium', 'modern', finish({ handle: 'LIP' })));
    const withIsland = priceKitchen(buildKitchen('lshape', 'medium', 'modern', finish({ handle: 'LIP' }), { size: 'medium' }));
    expect(withIsland.subtotal - without.subtotal).toBe(rates.islandPrice.medium);
  });

  it('breakdown lines always sum to the subtotal', () => {
    const p = priceKitchen(buildKitchen('lshape', 'large', 'classic-shaker', finish({ handle: 'CUP' })));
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
