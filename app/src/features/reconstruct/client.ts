import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

import { VIEW_ANGLES } from '@/domain/types';
import type { CapturedPhoto, CaptureSet, ReconstructionJob } from '@/domain/types';

const MAX_IMAGE_EDGE = 2048;

interface PollOptions {
  intervalMs?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  onUpdate?: (job: ReconstructionJob) => void;
}

function jobUrl(id?: string) {
  const base = process.env.EXPO_PUBLIC_RECONSTRUCT_URL;
  if (!base?.trim()) throw new Error('未配置建模服务地址。');
  const jobs = `${base.trim().replace(/\/+$/, '')}/v1/jobs`;
  return id === undefined ? jobs : `${jobs}/${encodeURIComponent(id)}`;
}

async function readJob(response: Response): Promise<ReconstructionJob> {
  if (!response.ok) {
    const messages: Partial<Record<number, string>> = {
      415: '照片格式不受支持，请返回拍照页重拍。',
      422: '照片不完整，请返回拍照页补拍。',
    };
    throw new Error(messages[response.status] ?? `建模服务请求失败（${response.status}）。`);
  }
  return response.json();
}

async function compress(photo: CapturedPhoto): Promise<string> {
  const context = ImageManipulator.manipulate(photo.uri);
  try {
    if (Math.max(photo.width, photo.height) > MAX_IMAGE_EDGE) {
      context.resize(
        photo.width >= photo.height ? { width: MAX_IMAGE_EDGE } : { height: MAX_IMAGE_EDGE },
      );
    }
    const image = await context.renderAsync();
    try {
      const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
      return saved.uri;
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}

export async function createJob(set: CaptureSet, signal?: AbortSignal): Promise<ReconstructionJob> {
  const url = jobUrl();
  const photos = VIEW_ANGLES.map((view) => {
    const photo = set.photos[view];
    if (!photo) throw new Error('需要拍齐四张照片后才能建模。');
    return photo;
  });
  const form = new FormData();
  form.append('carModelId', set.carModelId);
  for (const photo of photos) {
    const uri = await compress(photo);
    const name = `${photo.view}.jpg`;
    if (signal?.aborted) throw abortError();
    if (Platform.OS === 'web') {
      const file = await fetch(uri, { signal });
      form.append(photo.view, await file.blob(), name);
    } else {
      // React Native FormData accepts native file descriptors as well as text strings.
      form.append(photo.view, { uri, name, type: 'image/jpeg' } as unknown as Blob);
    }
  }
  return readJob(await fetch(url, { method: 'POST', body: form, signal }));
}

export async function getJob(id: string, signal?: AbortSignal): Promise<ReconstructionJob> {
  return readJob(await fetch(jobUrl(id), { signal }));
}

function abortError() {
  const error = new Error('已取消建模请求。');
  error.name = 'AbortError';
  return error;
}

export async function pollJob(
  id: string,
  { intervalMs = 1000, timeoutMs = 120000, signal, onUpdate }: PollOptions = {},
): Promise<ReconstructionJob> {
  if (signal?.aborted) throw abortError();
  const controller = new AbortController();
  let cancelPoll!: (error: Error) => void;
  const cancelled = new Promise<never>((_, reject) => {
    cancelPoll = reject;
  });
  function cancel(error: Error) {
    cancelPoll(error);
    controller.abort();
  }
  const onAbort = () => cancel(abortError());
  signal?.addEventListener('abort', onAbort, { once: true });
  const timeout = setTimeout(() => {
    const error = new Error('建模等待超时，请重试。');
    error.name = 'TimeoutError';
    cancel(error);
  }, timeoutMs);

  let delay: ReturnType<typeof setTimeout> | undefined;
  try {
    while (true) {
      const job = await Promise.race([getJob(id, controller.signal), cancelled]);
      onUpdate?.(job);
      if (job.status === 'succeeded' || job.status === 'failed') return job;
      const wait = new Promise<void>((resolve) => {
        delay = setTimeout(resolve, intervalMs);
      });
      await Promise.race([wait, cancelled]);
    }
  } finally {
    clearTimeout(timeout);
    clearTimeout(delay);
    signal?.removeEventListener('abort', onAbort);
  }
}
