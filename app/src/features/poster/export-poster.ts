import { ImageFormat, Skia } from '@shopify/react-native-skia';
import { Asset as BundledAsset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { drawPoster } from '@/features/poster/draw-poster';
import type { PosterContent } from '@/features/poster/input';
import { POSTER_HEIGHT, POSTER_WIDTH } from '@/features/poster/layout';

export async function getPosterFixture(): Promise<PosterContent> {
  const image = await BundledAsset.fromModule(require('./fixture.jpg')).downloadAsync();
  return {
    snapshotUri: image.localUri ?? image.uri,
    car: { brand: 'Aster', name: 'Kestrel', year: 2026 },
    pattern: {
      name: 'Vermilion Circuit',
      palette: ['#242827', '#BD3C24', '#EBDAC0', '#858681'],
    },
    finish: 'matte',
  };
}

export async function exportPoster(input: PosterContent) {
  const data = await Skia.Data.fromURI(input.snapshotUri);
  const snapshot = Skia.Image.MakeImageFromEncoded(data);
  data.dispose();
  if (!snapshot) throw new Error('无法读取车辆渲染图。');

  try {
    const surface = Skia.Surface.MakeOffscreen(POSTER_WIDTH, POSTER_HEIGHT);
    if (!surface) throw new Error('无法创建海报画布。');

    try {
      drawPoster(Skia, surface.getCanvas(), snapshot, input, new Date());
      surface.flush();
      const image = surface.makeImageSnapshot();
      try {
        const png = image.encodeToBytes(ImageFormat.PNG);
        if (png.length === 0) throw new Error('无法生成 PNG 海报。');
        const file = new File(
          Paths.cache,
          `car-wrap-${Date.now()}-${Math.random().toString(36).slice(2)}.png`,
        );
        await file.write(png);
        return file.uri;
      } finally {
        image.dispose();
      }
    } finally {
      surface.dispose();
    }
  } finally {
    snapshot.dispose();
  }
}

export async function savePoster(uri: string) {
  // Android's MediaStore requires no permission to add a photo on API 29+.
  if (Platform.OS === 'ios' || (Platform.OS === 'android' && Platform.Version < 29)) {
    const { granted, canAskAgain } = await requestPermissionsAsync(true, []);
    if (!granted) {
      throw new Error(
        canAskAgain ? '请允许保存海报到相册。' : '请在系统设置中允许保存海报到相册。',
      );
    }
  }
  await Asset.create(uri);
}

export async function sharePoster(uri: string) {
  if (!(await isAvailableAsync())) throw new Error('当前设备不支持系统分享。');
  await shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: '分享海报' });
}
