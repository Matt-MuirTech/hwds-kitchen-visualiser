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

  it('never puts a wall cupboard above a tall / fridge / oven / corner', () => {
    const k = build('lshape', 'medium');
    for (const run of k.runs) {
      const floor = floorSlots(run);
      const wall = wallSlots(run);
      floor.forEach((s, i) => {
        const blocks = s.type === 'tall' || s.type === 'corner' || s.applianceType === 'fridge' || s.applianceType === 'oven';
        if (blocks) expect(wall[i].type).toBe('spacer');
      });
    }
  });

  it('is deterministic (same layout+size → same design)', () => {
    expect(stripIds(build('lshape', 'medium'))).toBe(stripIds(build('lshape', 'medium')));
  });
});
