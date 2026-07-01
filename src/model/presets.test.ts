import { describe, expect, it } from 'vitest';
import { buildKitchen, defaultFinish, floorSlots, wallSlots } from './presets';
import { availableLayoutIds, sizes } from './catalogue';

describe('buildKitchen', () => {
  it('builds valid runs for every available layout × size', () => {
    for (const layoutId of availableLayoutIds) {
      for (const size of sizes) {
        const k = buildKitchen(layoutId, size, 'classic-shaker', defaultFinish());
        expect(k.runs.length).toBeGreaterThan(0);
        for (const run of k.runs) {
          // floor-row units must fit within the wall length budget
          const floorWidth = floorSlots(run).reduce((a, s) => a + s.widthMm, 0);
          expect(floorWidth).toBeLessThanOrEqual(run.lengthMm);
          // wall-row units likewise must not exceed the wall length
          const wallWidth = wallSlots(run).reduce((a, s) => a + s.widthMm, 0);
          expect(wallWidth).toBeLessThanOrEqual(run.lengthMm);
        }
      }
    }
  });

  it('stamps unique slot ids', () => {
    const k = buildKitchen('lshape', 'large', 'modern', defaultFinish());
    const ids = k.runs.flatMap((r) => r.slots.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('carries an empty obstacles array (Phase 3 ready)', () => {
    const k = buildKitchen('single', 'small', 'modern', defaultFinish());
    expect(k.runs.every((r) => Array.isArray(r.obstacles))).toBe(true);
  });

  it('throws on an unknown layout', () => {
    // @ts-expect-error testing the runtime guard
    expect(() => buildKitchen('hexagon', 'small', 'modern', defaultFinish())).toThrow();
  });
});
