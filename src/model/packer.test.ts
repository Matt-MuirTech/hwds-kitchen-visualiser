import { describe, expect, it } from 'vitest';
import { fill, type PackConstraints } from './packer';

const constraints: PackConstraints = {
  cabinetWidths: [300, 400, 450, 500, 600, 800, 1000],
  minCabinetWidthMm: 300,
  cornerLegMm: 900,
};

describe('packer.fill (Phase 1 stub)', () => {
  it('throws until the Phase 2 engine lands — this locks the signature', () => {
    expect(() => fill(3600, constraints, [], [])).toThrow(/Phase 2/);
  });
});
