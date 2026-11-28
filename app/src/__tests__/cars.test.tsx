import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import Cars from '../app/cars';
import Home from '../app/index';

function Capture() {
  const { carId } = useLocalSearchParams<{ carId: string }>();
  return <Text>{carId}</Text>;
}

it('opens the car list from the home screen', async () => {
  await renderRouter({ index: Home, cars: Cars });

  await fireEvent.press(await screen.findByRole('link', { name: '开始' }));

  expect(await screen.findByText('Toyota Camry 2025')).toBeTruthy();
  expect(screen).toHavePathname('/cars');
});

it('shows all three models and filters by body type', async () => {
  await renderRouter({ cars: Cars }, { initialUrl: '/cars' });

  expect(await screen.findByText('Toyota Camry 2025')).toBeTruthy();
  expect(screen.getByText('Honda CR-V 2025')).toBeTruthy();
  expect(screen.getByText('Volkswagen Golf 2025')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'SUV' }));
  expect(screen.queryByText('Toyota Camry 2025')).toBeNull();
  expect(screen.getByText('Honda CR-V 2025')).toBeTruthy();
  expect(screen.queryByText('Volkswagen Golf 2025')).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: '全部' }));
  expect(screen.getByText('Volkswagen Golf 2025')).toBeTruthy();
});

it('opens the selected car’s capture route', async () => {
  await renderRouter({ cars: Cars, 'capture/[carId]': Capture }, { initialUrl: '/cars' });

  await fireEvent.press(await screen.findByRole('button', { name: 'Honda CR-V 2025' }));

  expect(await screen.findByText('honda-cr-v-2025')).toBeTruthy();
  expect(screen).toHavePathname('/capture/honda-cr-v-2025');
});
