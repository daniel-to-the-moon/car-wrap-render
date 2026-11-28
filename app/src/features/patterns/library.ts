import { Asset } from 'expo-asset';

import type { WrapPattern } from '@/domain/types';
import { PREVIEW_PATTERNS } from './fixtures';

interface PatternAssets {
  (path: './index.json'): WrapPattern[];
  (path: string): number;
  keys(): string[];
}

declare const require: {
  context(directory: string, recursive: boolean, filter: RegExp): PatternAssets;
};

export function listPatterns(): WrapPattern[] {
  // Expo bundles files matched by the context even when the index paths are dynamic.
  // Jest's Node loader has no require.context and uses the local preview fixtures.
  let assets: PatternAssets;
  try {
    assets = require.context(
      '../../../../assets/patterns',
      true,
      /^(\.\/index\.json|\.\/[a-z0-9-]+\/(?:texture|thumbnail)\.png)$/,
    );
  } catch (error) {
    if (error instanceof TypeError && typeof require.context !== 'function') {
      return PREVIEW_PATTERNS;
    }
    throw error;
  }

  if (!assets.keys().includes('./index.json')) {
    return PREVIEW_PATTERNS;
  }

  return assets('./index.json').map((pattern) => ({
    ...pattern,
    texture: assetUri(assets, pattern.texture),
    thumbnail: assetUri(assets, pattern.thumbnail),
  }));
}

function assetUri(assets: PatternAssets, path: string): string {
  return Asset.fromModule(assets(`./${path}`)).uri;
}
