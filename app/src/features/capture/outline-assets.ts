/// <reference types="expo/types/metro-require" />

import { Asset } from 'expo-asset';

import type { CarModel, ViewAngle } from '@/domain/types';

const outlines =
  typeof require.context === 'function'
    ? require.context('../../../../assets/cars', true, /\.svg$/)
    : undefined;
const paths = new Set(outlines?.keys());

export function getOutlineSource(
  model: CarModel | undefined,
  view: ViewAngle,
): string | Asset | undefined {
  const path = model?.outlines?.[view]?.svg;
  if (!model || !path) {
    return undefined;
  }
  if (/^(https:\/\/|file:\/\/)/.test(path)) {
    return path;
  }
  const key = `./${model.id}/${path.replace(/^\.\//, '')}`;
  return outlines && paths.has(key) ? Asset.fromModule(outlines<number>(key)) : undefined;
}
