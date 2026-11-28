import { listPatterns } from './library';

it('supplies the preview fixtures when the generated catalog is absent', () => {
  const patterns = listPatterns();
  expect(patterns).toHaveLength(3);
  expect(new Set(patterns.map(({ id }) => id)).size).toBe(3);
  expect(patterns.every(({ thumbnail }) => thumbnail.startsWith('data:image/png;base64,'))).toBe(
    true,
  );
});
