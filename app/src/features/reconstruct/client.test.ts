import type { CaptureSet, ReconstructionErrorCode } from '@/domain/types';
import { VIEW_ANGLES } from '@/domain/types';
import { ImageManipulator } from 'expo-image-manipulator';
import { createJob, pollJob } from './client';

jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg' },
}));

const fetchMock = jest.fn();
const queued = { jobId: '123', status: 'queued', progress: 0 };
const succeeded = {
  jobId: '123',
  status: 'succeeded',
  progress: 1,
  resultUrl: 'https://cdn.test/model.glb',
};
const response = (body: unknown) => ({ ok: true, json: async () => body });
const originalFetch = globalThis.fetch;
const originalUrl = process.env.EXPO_PUBLIC_RECONSTRUCT_URL;

beforeEach(() => {
  globalThis.fetch = fetchMock;
  process.env.EXPO_PUBLIC_RECONSTRUCT_URL = 'https://reconstruct.test/';
  fetchMock.mockReset();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalUrl === undefined) delete process.env.EXPO_PUBLIC_RECONSTRUCT_URL;
  else process.env.EXPO_PUBLIC_RECONSTRUCT_URL = originalUrl;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('uploads four resized images and the car ID as multipart data', async () => {
  const append = jest.spyOn(FormData.prototype, 'append').mockImplementation(() => {});
  const save = jest.fn(async () => ({ uri: 'file:///resize.jpg', width: 2048, height: 1024 }));
  const context = {
    resize: jest.fn(),
    renderAsync: jest.fn(async () => ({ saveAsync: save, release: jest.fn() })),
    release: jest.fn(),
  };
  jest
    .mocked(ImageManipulator.manipulate)
    .mockReturnValue(context as unknown as ReturnType<typeof ImageManipulator.manipulate>);
  const capture: CaptureSet = {
    carModelId: 'sedan',
    photos: Object.fromEntries(
      VIEW_ANGLES.map((view) => [
        view,
        {
          view,
          uri: `file:///${view}.png`,
          width: 4000,
          height: 2000,
        },
      ]),
    ),
  };
  fetchMock.mockResolvedValue(response(queued));

  await expect(createJob(capture)).resolves.toEqual(queued);
  const [url, request] = fetchMock.mock.calls[0];
  expect(url).toBe('https://reconstruct.test/v1/jobs');
  expect(request.method).toBe('POST');
  expect(request.headers).toBeUndefined();
  expect(request.body).toBeInstanceOf(FormData);
  expect(append.mock.calls[0]).toEqual(['carModelId', 'sedan']);
  expect(append.mock.calls.slice(1)).toEqual(
    VIEW_ANGLES.map((view) => [
      view,
      { uri: 'file:///resize.jpg', name: `${view}.jpg`, type: 'image/jpeg' },
    ]),
  );
  expect(context.resize).toHaveBeenCalledTimes(4);
  expect(context.resize).toHaveBeenCalledWith({ width: 2048 });
  expect(save).toHaveBeenCalledTimes(4);
});

test('polls through progress and returns the successful job', async () => {
  jest.useFakeTimers();
  const progress = { ...queued, status: 'processing', progress: 0.6 };
  fetchMock.mockResolvedValueOnce(response(progress)).mockResolvedValueOnce(response(succeeded));
  const onUpdate = jest.fn();
  const polling = pollJob('123', { onUpdate });
  const assertion = expect(polling).resolves.toEqual(succeeded);
  await jest.advanceTimersByTimeAsync(1000);
  await assertion;
  expect(onUpdate.mock.calls).toEqual([[progress], [succeeded]]);
  expect(fetchMock.mock.calls[0][0]).toBe('https://reconstruct.test/v1/jobs/123');
});

test.each<ReconstructionErrorCode>([
  'CAR_NOT_FOUND',
  'POSE_ESTIMATION_FAILED',
  'PHOTO_TOO_DARK',
  'PHOTO_BLURRY',
  'INTERNAL',
])('returns the failure job and retake views for %s', async (errorCode) => {
  const failed = { ...queued, status: 'failed', errorCode, retakeViews: ['left'] };
  fetchMock.mockResolvedValue(response(failed));
  await expect(pollJob('123')).resolves.toEqual(failed);
});

test('times out and aborts an unresponsive request', async () => {
  jest.useFakeTimers();
  fetchMock.mockReturnValue(new Promise(() => {}));
  const polling = pollJob('123', { timeoutMs: 100 });
  const assertion = expect(polling).rejects.toMatchObject({ name: 'TimeoutError' });
  await jest.advanceTimersByTimeAsync(100);
  await assertion;
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
});

test('propagates caller cancellation and stops polling', async () => {
  const controller = new AbortController();
  fetchMock.mockReturnValue(new Promise(() => {}));
  const polling = pollJob('123', { signal: controller.signal });
  controller.abort();
  await expect(polling).rejects.toMatchObject({ name: 'AbortError' });
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
