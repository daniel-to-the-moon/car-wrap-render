import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';

import ReconstructionScreen from '@/app/reconstruct/[jobId]';
import type { ReconstructionJob } from '@/domain/types';
import { createJob, pollJob } from './client';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(),
}));
jest.mock('./client', () => ({ createJob: jest.fn(), pollJob: jest.fn() }));

const queued: ReconstructionJob = { jobId: '123', status: 'queued', progress: 0 };
const capture = { carModelId: 'sedan', photos: {} };
const captureSet = JSON.stringify(capture);
const car = '{"id":"sedan"}';

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ jobId: 'new', captureSet, car });
  jest.mocked(createJob).mockResolvedValue(queued);
});

test('uploads a new capture and navigates to the returned viewer job', async () => {
  jest.mocked(pollJob).mockResolvedValue({ ...queued, status: 'succeeded', progress: 1 });
  await render(<ReconstructionScreen />);
  await waitFor(() => {
    expect(createJob).toHaveBeenCalledWith(capture, expect.anything());
    expect(router.replace).toHaveBeenCalledWith({
      pathname: '/viewer/[jobId]',
      params: { jobId: '123' },
    });
  });
});

test('forwards only requested retake views with the original capture', async () => {
  jest.mocked(pollJob).mockResolvedValue({
    ...queued,
    status: 'failed',
    errorCode: 'PHOTO_TOO_DARK',
    retakeViews: ['rear'],
  });
  await render(<ReconstructionScreen />);
  fireEvent.press(await screen.findByRole('button', { name: '返回重拍' }));
  expect(router.replace).toHaveBeenCalledWith({
    pathname: '/capture/[carId]',
    params: { carId: 'sedan', captureSet, car, retakeViews: '["rear"]' },
  });
});

test('returns to car picker for an unavailable car', async () => {
  jest
    .mocked(pollJob)
    .mockResolvedValue({ ...queued, status: 'failed', errorCode: 'CAR_NOT_FOUND' });
  await render(<ReconstructionScreen />);
  fireEvent.press(await screen.findByRole('button', { name: '返回选车' }));
  expect(router.replace).toHaveBeenCalledWith('/cars');
});

test('resumes the same job after a polling timeout', async () => {
  jest
    .mocked(pollJob)
    .mockRejectedValueOnce(new Error('建模等待超时，请重试。'))
    .mockResolvedValueOnce({ ...queued, status: 'succeeded', progress: 1 });
  await render(<ReconstructionScreen />);
  fireEvent.press(await screen.findByRole('button', { name: '重试' }));
  await waitFor(() => expect(router.replace).toHaveBeenCalledTimes(1));
  expect(createJob).toHaveBeenCalledTimes(1);
  expect(jest.mocked(pollJob).mock.calls.map(([id]) => id)).toEqual(['123', '123']);
});
