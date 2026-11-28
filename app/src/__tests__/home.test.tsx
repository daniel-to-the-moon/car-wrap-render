import { renderRouter, screen } from 'expo-router/testing-library';

import Home from '../app/index';

it('renders the home screen', async () => {
  await renderRouter({ index: Home });
  expect(await screen.findByText('拍 4 张照片，看你的车贴上拉花')).toBeTruthy();
});
