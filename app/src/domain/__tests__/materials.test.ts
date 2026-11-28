import { MATERIAL_PRESETS } from '../materials';

describe('material presets', () => {
  it('keeps PBR params in [0, 1]', () => {
    for (const params of Object.values(MATERIAL_PRESETS)) {
      for (const value of Object.values(params)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });

  it('matte is rougher than gloss and has no clearcoat', () => {
    expect(MATERIAL_PRESETS.matte.roughness).toBeGreaterThan(MATERIAL_PRESETS.gloss.roughness);
    expect(MATERIAL_PRESETS.matte.clearcoat).toBe(0);
  });
});
