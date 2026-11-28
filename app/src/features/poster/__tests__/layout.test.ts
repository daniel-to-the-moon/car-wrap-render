import {
  fitPosterText,
  getPosterLayout,
  POSTER_HEIGHT,
  POSTER_WIDTH,
} from '@/features/poster/layout';

describe('poster layout', () => {
  it.each([3, 4, 5])('lays out %i evenly spaced swatches inside the page', (count) => {
    const { palette, swatches } = getPosterLayout(count);
    expect(swatches).toHaveLength(count);
    expect(swatches.at(0)?.x).toBe(palette.x);
    const last = swatches.at(-1);
    expect(last && last.x + last.width).toBeCloseTo(palette.x + palette.width);
    swatches.slice(1).forEach((swatch, i) => {
      const previous = swatches[i];
      expect(previous && swatch.x - previous.x - previous.width).toBeGreaterThan(0);
    });
    expect(palette.x + palette.width).toBeLessThan(POSTER_WIDTH);
    expect(palette.y + palette.height).toBeLessThan(POSTER_HEIGHT);
  });

  it('uses no swatches when there is no wrap', () => {
    expect(getPosterLayout(0).swatches).toEqual([]);
  });

  it('preserves a short title at the requested size', () => {
    const measure = (text: string, size: number) => Array.from(text).length * size;
    expect(fitPosterText('甲乙', 300, 96, 42, measure)).toEqual({ text: '甲乙', size: 96 });
  });

  it('shrinks and truncates a long title at a Unicode code point boundary', () => {
    const measure = (text: string, size: number) => Array.from(text).length * size;
    const result = fitPosterText('🚘'.repeat(90), 300, 96, 42, measure);
    expect(result.size).toBe(42);
    expect(result.text).toBe('🚘'.repeat(6) + '…');
    expect(measure(result.text, result.size)).toBeLessThanOrEqual(300);
  });
});
