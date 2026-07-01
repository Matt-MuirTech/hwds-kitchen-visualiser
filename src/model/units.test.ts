import { describe, expect, it } from 'vitest';
import { compatibleUnits, inferUnitType, unitByKey } from './units';

describe('units catalogue', () => {
  it('offers only same-row swaps', () => {
    expect(compatibleUnits('base').every((u) => u.row === 'floor')).toBe(true);
    expect(compatibleUnits('wall').every((u) => u.row === 'wall')).toBe(true);
    // a floor slot must never be offered a wall unit
    expect(compatibleUnits('base').some((u) => u.row === 'wall')).toBe(false);
  });

  it('infers a sensible catalogue type for preset slots', () => {
    expect(inferUnitType('appliance', 'sink', 900)?.applianceType).toBe('sink');
    expect(inferUnitType('appliance', 'dishwasher', 600)?.key).toBe('DISHWASHER DOOR');
    expect(inferUnitType('corner', undefined, 1000)?.slotType).toBe('corner');
    expect(inferUnitType('base', undefined, 600)?.key).toBe('SINGLE DOOR');
    expect(inferUnitType('base', undefined, 900)?.key).toBe('DOUBLE DOOR');
    expect(inferUnitType('wall', undefined, 600)?.key).toBe('SINGLE DOOR TOP');
  });

  it('every offered unit width list includes its default width', () => {
    for (const u of compatibleUnits('base').concat(compatibleUnits('wall'))) {
      expect(u.widthsMm).toContain(u.defaultWidthMm);
    }
  });

  it('unitByKey round-trips', () => {
    expect(unitByKey('SINGLE DOOR')?.label).toBe('Single door');
    expect(unitByKey('nope')).toBeUndefined();
  });
});
