import { getCarModel, listCarModels } from '../catalog';

it('lists a distinct model for each supported body type', () => {
  const cars = listCarModels();

  expect(cars.map((car) => car.bodyType)).toEqual(['sedan', 'suv', 'hatchback']);
  expect(new Set(cars.map((car) => car.id)).size).toBe(3);
  expect(cars.every((car) => car.thumbnail && Object.keys(car.outlines).length === 4)).toBe(true);
});

it('finds a car by ID and returns undefined for unknown IDs', () => {
  expect(getCarModel('honda-cr-v-2025')).toMatchObject({ name: 'CR-V', bodyType: 'suv' });
  expect(getCarModel('unknown')).toBeUndefined();
});
