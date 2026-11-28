import type {
  SkCanvas,
  SkImage,
  SkParagraphStyle,
  SkTypefaceFontProvider,
} from '@shopify/react-native-skia';

import type { PosterContent } from '@/features/poster/input';
import {
  fitPosterText,
  getPosterLayout,
  POSTER_HEIGHT,
  POSTER_WIDTH,
} from '@/features/poster/layout';

type SkiaApi = typeof import('@shopify/react-native-skia').Skia;
type PosterMetadata = Omit<PosterContent, 'snapshotUri'>;

const PAPER = '#F4EEE1';
const INK = '#1D2220';
const MUTED = '#565851';
const ACCENT = '#AD351E';

const FINISH_NOTES = {
  gloss: ['Gloss', 'A high-shine finish brings out crisp reflections.'],
  matte: ['Matte', 'A low-sheen finish softens reflections.'],
} as const;

export function drawPoster(
  skia: SkiaApi,
  canvas: SkCanvas,
  snapshot: SkImage,
  metadata: PosterMetadata,
  date: Date,
  fonts?: SkTypefaceFontProvider,
) {
  const colors =
    metadata.pattern?.palette
      .filter((color) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color))
      .slice(0, 5) ?? [];
  const { title, image, swatches, margin, contentWidth } = getPosterLayout(colors.length);
  const paint = skia.Paint();
  const box = (x: number, y: number, width: number, height: number, color: string) => {
    paint.setColor(skia.Color(color));
    canvas.drawRect(skia.XYWHRect(x, y, width, height), paint);
  };
  const text = (
    value: string,
    x: number,
    y: number,
    width: number,
    preferredSize: number,
    minimumSize: number,
    color = INK,
    bold = false,
  ) => {
    const build = (content: string, fontSize: number) => {
      const style: SkParagraphStyle = {
        maxLines: 1,
        textStyle: {
          color: skia.Color(color),
          fontFamilies: fonts ? ['Poster'] : undefined,
          fontSize,
          fontStyle: { weight: bold ? 700 : 400 },
        },
      };
      const builder = skia.ParagraphBuilder.Make(style, fonts);
      try {
        return builder.addText(content).build();
      } finally {
        builder.dispose();
      }
    };
    const fitted = fitPosterText(value, width, preferredSize, minimumSize, (content, size) => {
      const paragraph = build(content, size);
      try {
        paragraph.layout(width);
        return paragraph.getMaxIntrinsicWidth();
      } finally {
        paragraph.dispose();
      }
    });
    const paragraph = build(fitted.text, fitted.size);
    try {
      paragraph.layout(width);
      paragraph.paint(canvas, x, y);
    } finally {
      paragraph.dispose();
    }
  };

  try {
    box(0, 0, POSTER_WIDTH, POSTER_HEIGHT, PAPER);
    box(margin, 100, contentWidth, 3, INK);
    text('VEHICLE WRAP ANALYSIS', margin, 54, contentWidth, 23, 23, ACCENT, true);
    text(
      `${metadata.car.brand} ${metadata.car.name}`,
      title.x,
      title.y,
      title.width,
      108,
      48,
      INK,
      true,
    );
    text(String(metadata.car.year), margin, 261, contentWidth, 32, 32, MUTED);

    const scale = Math.min(image.width / snapshot.width(), image.height / snapshot.height());
    const imageWidth = snapshot.width() * scale;
    const imageHeight = snapshot.height() * scale;
    box(image.x, image.y, image.width, image.height, '#191C1B');
    paint.setColor(skia.Color('#FFFFFF'));
    canvas.drawImageRect(
      snapshot,
      skia.XYWHRect(0, 0, snapshot.width(), snapshot.height()),
      skia.XYWHRect(
        image.x + (image.width - imageWidth) / 2,
        image.y + (image.height - imageHeight) / 2,
        imageWidth,
        imageHeight,
      ),
      paint,
    );

    text('COLOUR PALETTE', margin, 1173, contentWidth, 28, 28, ACCENT, true);
    text(metadata.pattern?.name ?? 'Original paint', margin, 1207, contentWidth, 31, 24);
    swatches.forEach(({ x, y, width, height }, i) => {
      const color = colors[i];
      if (!color) return;
      box(x, y, width, height, color);
      text(color.toUpperCase(), x, y + height + 15, width, 25, 18);
    });
    if (colors.length === 0) {
      text('No wrap colours selected.', margin, 1280, contentWidth, 28, 24, MUTED);
    }

    box(margin, 1475, contentWidth, 2, INK);
    text('MATERIAL FINISH', margin, 1517, contentWidth, 28, 28, ACCENT, true);
    const [finish, note] = FINISH_NOTES[metadata.finish];
    text(finish, margin, 1565, contentWidth, 54, 36, INK, true);
    text(note, margin, 1640, contentWidth, 32, 24, MUTED);

    box(margin, 1781, contentWidth, 3, INK);
    text('Car Wrap Render', margin, 1810, 500, 30, 25, INK, true);
    text(date.toISOString().slice(0, 10), 810, 1810, 198, 27, 23, MUTED);
  } finally {
    paint.dispose();
  }
}
