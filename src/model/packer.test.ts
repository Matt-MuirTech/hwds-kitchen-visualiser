import { describe, expect, it } from 'vitest';
import { fill, packWidths, defaultConstraints } from './packer';
import { snapWidth, CABINET_WIDTHS, MIN_CABINET_WIDTH_MM } from './dimensions';
import type { Slot } from './types';

describe('snapWidth', () => {
  it('snaps arbitrary widths to the nearest standard', () => {
    expect(snapWidth(610)).toBe(600);
    expect(snapWidth(680)).toBe(700);
    expect(snapWidth(2000)).toBe(1200);
    expect(snapWidth(100)).toBe(500);
  });
  it('only ever returns standard widths', () => {
    for (const t of [317, 512, 733, 999, 1150]) {
      expect(CABINET_WIDTHS).toContain(snapWidth(t));
    }
  });
});

describe('packWidths', () => {
  it('fills an exact multiple of 600 with 600s and no filler', () => {
    const { widths, fillerMm } = packWidths(3600);
    expect(widths.every((w) => w === 600)).toBe(true);
    expect(widths.reduce((a, w) => a + w, 0)).toBe(3600);
    expect(fillerMm).toBe(0);
  });

  it('biases to 600 then finishes with a standard width when it lands cleanly', () => {
    // 3500 = 5×600 + 500 (500 is a standard width) -> no filler
    const { widths, fillerMm } = packWidths(3500);
    expect(widths.filter((w) => w === 600).length).toBe(5);
    expect(widths).toContain(500);
    expect(fillerMm).toBe(0);
  });

  it('never emits a cabinet below the minimum width; sub-500 remainder is filler', () => {
    const { widths, fillerMm } = packWidths(2700); // 4×600=2400, 300 left, no cabinet <500 -> filler
    expect(widths.every((w) => w >= MIN_CABINET_WIDTH_MM)).toBe(true);
    expect(widths.reduce((a, w) => a + w, 0) + fillerMm).toBe(2700);
    expect(fillerMm).toBe(300);
  });

  it('total packed width never exceeds the available length', () => {
    for (const len of [800, 1234, 2345, 4321]) {
      const { widths, fillerMm } = packWidths(len);
      expect(widths.reduce((a, w) => a + w, 0) + fillerMm).toBe(len);
    }
  });
});

describe('fill', () => {
  it('preserves locked slots and fills the rest to the run length', () => {
    const locked: Slot[] = [{ id: 'lock-sink', type: 'appliance', applianceType: 'sink', widthMm: 900, unitKey: 'BUTLER SINK', label: 'Sink' }];
    const slots = fill(3600, defaultConstraints, [], locked);
    expect(slots[0].id).toBe('lock-sink');
    const total = slots.reduce((a, s) => a + s.widthMm, 0);
    expect(total).toBeLessThanOrEqual(3600);
    // remaining 2700 packs into standard widths
    expect(slots.slice(1).every((s) => s.widthMm >= MIN_CABINET_WIDTH_MM || s.type === 'filler')).toBe(true);
  });

  it('reserves obstacle spans', () => {
    const slots = fill(3000, defaultConstraints, [{ kind: 'window', positionMm: 1000, widthMm: 1200 }], []);
    const total = slots.reduce((a, s) => a + s.widthMm, 0);
    expect(total).toBeLessThanOrEqual(3000 - 1200);
  });
});
