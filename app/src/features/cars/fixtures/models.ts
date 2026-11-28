import type { ImageSourcePropType } from 'react-native';

import type { CarModel } from '@/domain/types';

type Fixture = {
  model: CarModel;
  cover: ImageSourcePropType;
};

type Vehicle = Pick<CarModel, 'id' | 'brand' | 'name' | 'year' | 'bodyType' | 'dimensions'>;

function model(vehicle: Vehicle): CarModel {
  const [length, width, height] = vehicle.dimensions;
  const sideDistance = length * 1.2;
  const endDistance = width * 1.5;
  const target: [number, number, number] = [0, height / 2, 0];

  return {
    ...vehicle,
    mesh: 'mesh.glb',
    thumbnail: 'thumbnail.png',
    outlines: {
      front: {
        view: 'front',
        svg: 'outlines/front.svg',
        camera: { position: [0, 1.2, -endDistance], target, fovYDeg: 50 },
      },
      left: {
        view: 'left',
        svg: 'outlines/left.svg',
        camera: { position: [-sideDistance, 1.2, 0], target, fovYDeg: 50 },
      },
      rear: {
        view: 'rear',
        svg: 'outlines/rear.svg',
        camera: { position: [0, 1.2, endDistance], target, fovYDeg: 50 },
      },
      right: {
        view: 'right',
        svg: 'outlines/right.svg',
        camera: { position: [sideDistance, 1.2, 0], target, fovYDeg: 50 },
      },
    },
  };
}

// 示例只提供封面及元数据。真实网格和轮廓文件由车型包提供。
export const fixtures: Fixture[] = [
  {
    model: model({
      id: 'toyota-camry-2025',
      brand: 'Toyota',
      name: 'Camry',
      year: 2025,
      bodyType: 'sedan',
      dimensions: [4.92, 1.84, 1.45],
    }),
    cover: require('./camry/thumbnail.png'),
  },
  {
    model: model({
      id: 'honda-cr-v-2025',
      brand: 'Honda',
      name: 'CR-V',
      year: 2025,
      bodyType: 'suv',
      dimensions: [4.69, 1.87, 1.68],
    }),
    cover: require('./cr-v/thumbnail.png'),
  },
  {
    model: model({
      id: 'volkswagen-golf-2025',
      brand: 'Volkswagen',
      name: 'Golf',
      year: 2025,
      bodyType: 'hatchback',
      dimensions: [4.28, 1.79, 1.46],
    }),
    cover: require('./golf/thumbnail.png'),
  },
];
