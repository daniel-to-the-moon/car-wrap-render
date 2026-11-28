import type { CarModel, MaterialFinish, WrapPattern } from '@/domain/types';

export interface PosterInput {
  snapshotUri: string;
  car: CarModel;
  pattern: WrapPattern | null;
  finish: MaterialFinish;
}

export interface PosterContent {
  snapshotUri: string;
  car: Pick<CarModel, 'brand' | 'name' | 'year'>;
  pattern: Pick<WrapPattern, 'name' | 'palette'> | null;
  finish: MaterialFinish;
}

export function readPosterInput(input: string | undefined): PosterContent | null {
  if (!input) return null;
  try {
    const { snapshotUri, car, pattern, finish } = JSON.parse(input) as Partial<PosterContent>;
    if (
      typeof snapshotUri !== 'string' ||
      !/^(file:|content:|blob:|data:image\/(png|jpeg);base64,)/i.test(snapshotUri) ||
      typeof car?.brand !== 'string' ||
      typeof car.name !== 'string' ||
      !Number.isInteger(car.year) ||
      (finish !== 'gloss' && finish !== 'matte') ||
      (pattern !== null && (typeof pattern?.name !== 'string' || !Array.isArray(pattern.palette)))
    ) {
      return null;
    }
    return { snapshotUri, car, pattern, finish };
  } catch {
    return null;
  }
}
