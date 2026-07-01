import { describe, expect, it } from 'vitest';
import { buildKitchen, defaultFinish, floorSlots, wallSlots } from './presets';
import { ruleViolations, isSink, isFridge, isStove } from './rules';
import { sizes, availableLayoutIds } from './catalogue';
import type { Kitchen } from './types';

const build = (layout: 'single' | 'lshape', size: 'small' | 'medium' | 'large') =>
  buildKitchen(layout, size, 'classic-shaker', defaultFinish());

const stripIds = (k: Kitchen) => JSON.stringify(k.runs.map((r) => ({ ...r, id: '', slots: r.slots.map((s) => ({ ...s, id: '' })) })));

describe('auto-design', () => {
  it('every run is rules-compliant and fits its wall length', () => {
    for (const layout of availableLayoutIds as ('single' | 'lshape')[]) {
      for (const size of sizes) {
        const k = build(layout, size);
        for (const run of k.runs) {
          const floor = floorSlots(run);
          expect(ruleViolations(floor)).toEqual([]);
          expect(floor.reduce((a, s) => a + s.widthMm, 0)).toBeLessThanOrEqual(run.lengthMm);
          expect(wallSlots(run).reduce((a, s) => a + s.widthMm, 0)).toBeLessThanOrEqual(run.lengthMm);
        }
      }
    }
  });

  it('places a sink+DW+bin run and (in bigger kitchens) a stove; fridge sits apart from the stove', () => {
    const k = build('lshape', 'large');
    const sinkRun = k.runs.find((r) => floorSlots(r).some(isSink))!;
    const fridgeRun = k.runs.find((r) => floorSlots(r).some(isFridge))!;
    expect(sinkRun).toBeTruthy();
    expect(fridgeRun).toBeTruthy();
    // fridge is never on the same run as the stove
    expect(floorSlots(fridgeRun).some(isStove)).toBe(false);
    // the sink run carries the stove
    expect(floorSlots(sinkRun).some(isStove)).toBe(true);
  });

  it('includes drawer banks (not just doors)', () => {
    const k = build('single', 'large');
    const drawers = k.runs.flatMap(floorSlots).filter((s) => /DRAW/i.test(s.unitKey ?? ''));
    expect(drawers.length).toBeGreaterThan(0);
  });

  it('never puts a wall cupboard above a tall / fridge / oven / corner (by position)', () => {
    for (const size of sizes) {
      const k = build('lshape', size);
      for (const run of k.runs) {
        // x-intervals of blocking floor slots
        let fx = 0;
        const blocked: [number, number][] = [];
        for (const s of floorSlots(run)) {
          const blocks = s.type === 'tall' || s.type === 'corner' || s.applianceType === 'fridge' || s.applianceType === 'oven';
          if (blocks) blocked.push([fx, fx + s.widthMm]);
          fx += s.widthMm;
        }
        // x-intervals of actual wall cupboards
        let wx = 0;
        for (const s of wallSlots(run)) {
          if (s.type === 'wall') {
            const a = wx, b = wx + s.widthMm;
            for (const [c, d] of blocked) expect(b <= c || a >= d).toBe(true); // no overlap
          }
          wx += s.widthMm;
        }
      }
    }
  });

  it('respects minimum widths: wall cupboards >=400mm, base units >=200mm', () => {
    for (const layout of availableLayoutIds as ('single' | 'lshape')[]) {
      for (const size of sizes) {
        const k = build(layout, size);
        for (const run of k.runs) {
          for (const s of wallSlots(run)) if (s.type === 'wall') expect(s.widthMm).toBeGreaterThanOrEqual(400);
          for (const s of floorSlots(run)) expect(s.widthMm).toBeGreaterThanOrEqual(200);
        }
      }
    }
  });

  it('is deterministic (same layout+size → same design)', () => {
    expect(stripIds(build('lshape', 'medium'))).toBe(stripIds(build('lshape', 'medium')));
  });
});
