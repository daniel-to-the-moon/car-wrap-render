export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1920;

const MARGIN = 72;
const CONTENT_WIDTH = POSTER_WIDTH - 2 * MARGIN;

export function getPosterLayout(colorCount: number) {
  const title = { x: MARGIN, y: 120, width: CONTENT_WIDTH, height: 140 };
  const image = { x: 0, y: 320, width: POSTER_WIDTH, height: 820 };
  const palette = { x: MARGIN, y: 1255, width: CONTENT_WIDTH, height: 115 };
  const gap = 14;
  const swatchWidth = colorCount > 0 ? (palette.width - gap * (colorCount - 1)) / colorCount : 0;
  const swatches = Array.from({ length: colorCount }, (_, i) => ({
    x: palette.x + i * (swatchWidth + gap),
    y: palette.y,
    width: swatchWidth,
    height: palette.height,
  }));
  return { title, image, palette, swatches, margin: MARGIN, contentWidth: CONTENT_WIDTH };
}

export function fitPosterText(
  text: string,
  maxWidth: number,
  preferredSize: number,
  minimumSize: number,
  measure: (text: string, size: number) => number,
) {
  for (let size = preferredSize; size >= minimumSize; size -= 1) {
    if (measure(text, size) <= maxWidth) {
      return { text, size };
    }
  }

  const size = minimumSize;
  const ellipsis = '…';
  if (measure(ellipsis, size) > maxWidth) {
    return { text: '', size };
  }
  const letters = Array.from(text);
  let left = 0;
  let right = letters.length;
  while (left < right) {
    const middle = Math.ceil((left + right) / 2);
    if (measure(letters.slice(0, middle).join('') + ellipsis, size) <= maxWidth) {
      left = middle;
    } else {
      right = middle - 1;
    }
  }
  return { text: letters.slice(0, left).join('').trimEnd() + ellipsis, size };
}
