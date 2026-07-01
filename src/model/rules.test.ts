import { describe, expect, it } from 'vitest';
import { dwAdjacentToSink, fridgeAtEnd, binWidthOk, seatDwNextToSink, inferZone, ruleViolations, needsStoveUpstand } from './rules';
import type { Slot } from './types';

const slot = (over: Partial<Slot>): Slot => ({ id: Math.random().toString(36).slice(2), type: 'base', widthMm: 600, ...over });

const sink = slot({ type: 'appliance', applianceType: 'sink', unitKey: 'BUTLER SINK', label: 'Sink' });
const dw = slot({ type: 'appliance', applianceType: 'dishwasher', unitKey: 'DISHWASHER DOOR', label: 'DW' });
const fridge = slot({ type: 'tall', applianceType: 'fridge', unitKey: 'FRIDGE', label: 'Fridge' });
const stove = slot({ type: 'tall', applianceType: 'oven', unitKey: 'BUILT IN OVEN', label: 'Oven' });
const door = () => slot({ unitKey: 'SINGLE DOOR', label: 'Single door' });
const bin600 = slot({ unitKey: 'BIN OR PULL OUT', label: 'BIN', widthMm: 600 });
const bin300 = slot({ unitKey: 'BIN OR PULL OUT', label: 'BIN', widthMm: 300 });

describe('placement predicates', () => {
  it('DW adjacent to sink', () => {
    expect(dwAdjacentToSink([sink, dw, door()])).toBe(true);
    expect(dwAdjacentToSink([door(), sink, dw])).toBe(true);
    expect(dwAdjacentToSink([sink, door(), dw])).toBe(false);
    expect(dwAdjacentToSink([door(), door()])).toBe(true); // rule N/A
  });

  it('fridge must be at the end of a run', () => {
    expect(fridgeAtEnd([fridge, door(), door()])).toBe(true);
    expect(fridgeAtEnd([door(), door(), fridge])).toBe(true);
    expect(fridgeAtEnd([door(), fridge, door()])).toBe(false);
  });

  it('bin unit must be at least 600mm', () => {
    expect(binWidthOk([door(), bin600])).toBe(true);
    expect(binWidthOk([door(), bin300])).toBe(false);
  });

  it('stove slots get the taller upstand', () => {
    expect(needsStoveUpstand(stove)).toBe(true);
    expect(needsStoveUpstand(door())).toBe(false);
  });
});

describe('seatDwNextToSink', () => {
  it('moves the DW to sit right after the sink', () => {
    const before = [sink, door(), dw, door()];
    expect(dwAdjacentToSink(before)).toBe(false);
    const after = seatDwNextToSink(before);
    expect(dwAdjacentToSink(after)).toBe(true);
    expect(after.length).toBe(before.length);
  });
});

describe('inferZone + ruleViolations', () => {
  it('names the zone from the run contents', () => {
    expect(inferZone([sink, dw])).toBe('Sink & DW');
    expect(inferZone([stove, door()])).toBe('Stove / Oven');
    expect(inferZone([door(), door()])).toBe('Cabinetry');
  });
  it('lists violations, empty when compliant', () => {
    expect(ruleViolations([sink, dw, door(), fridge])).toEqual([]);
    expect(ruleViolations([sink, door(), dw, door(), fridge]).length).toBeGreaterThan(0);
  });
});
