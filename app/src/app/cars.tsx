import { Stack, useRouter } from 'expo-router';

import { CarGrid } from '@/features/cars/CarGrid';

export default function Cars() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: '选择车型' }} />
      <CarGrid
        onSelect={(car) =>
          router.push({
            pathname: '/capture/[carId]',
            params: { carId: car.id, car: JSON.stringify(car) },
          })
        }
      />
    </>
  );
}
