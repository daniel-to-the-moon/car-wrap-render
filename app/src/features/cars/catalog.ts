import type { ImageSourcePropType } from 'react-native';

import type { CarModel } from '@/domain/types';

import { fixtures } from './fixtures/models';

export function listCarModels(): CarModel[] {
  return fixtures.map(({ model }) => model);
}

export function getCarModel(id: string): CarModel | undefined {
  return fixtures.find(({ model }) => model.id === id)?.model;
}

export function getCarCover(id: string): ImageSourcePropType | undefined {
  return fixtures.find(({ model }) => model.id === id)?.cover;
}
