import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { VIEW_ANGLES } from '@/domain/types';
import type { CaptureSet, ReconstructionJob, ViewAngle } from '@/domain/types';
import { createJob, pollJob } from '@/features/reconstruct/client';

function readCaptureSet(value?: string): CaptureSet | undefined {
  if (!value) return undefined;
  try {
    const set: CaptureSet = JSON.parse(value);
    if (typeof set?.carModelId === 'string' && set.photos) return set;
  } catch {
    return undefined;
  }
}

interface Failure {
  message: string;
  action: 'retry' | 'cars' | 'retake';
  retakeViews?: ViewAngle[];
}

function jobFailure(job: ReconstructionJob): Failure {
  switch (job.errorCode) {
    case 'CAR_NOT_FOUND':
      return { message: '该车型暂不可用，请重新选择车型。', action: 'cars' };
    case 'POSE_ESTIMATION_FAILED':
    case 'PHOTO_TOO_DARK':
    case 'PHOTO_BLURRY': {
      const retakeViews = VIEW_ANGLES.filter((view) => job.retakeViews?.includes(view));
      const message = {
        POSE_ESTIMATION_FAILED: '照片与车型轮廓不匹配。',
        PHOTO_TOO_DARK: '部分照片光线不足。',
        PHOTO_BLURRY: '部分照片不够清晰。',
      }[job.errorCode];
      return retakeViews.length
        ? { message: message + '请重拍标记的视角。', action: 'retake', retakeViews }
        : { message: message + '未收到需要重拍的视角，请重试。', action: 'retry' };
    }
    default:
      return { message: '建模服务暂时无法完成请求，请稍后重试。', action: 'retry' };
  }
}

export default function ReconstructionScreen() {
  const { jobId, carId, captureSet, car } = useLocalSearchParams<{
    jobId: string;
    carId?: string;
    captureSet?: string;
    car?: string;
  }>();
  const [job, setJob] = useState<ReconstructionJob>();
  const [failure, setFailure] = useState<Failure>();
  const [attempt, setAttempt] = useState(0);
  const resumeJob = useRef<{ route: string; id: string } | undefined>(undefined);

  useEffect(() => {
    if (!jobId) return;
    const controller = new AbortController();
    const { signal } = controller;
    const route = JSON.stringify([jobId, captureSet]);
    async function run() {
      let id = jobId;
      if (id === 'new') {
        const set = readCaptureSet(captureSet);
        if (!set) {
          setFailure({ message: '找不到拍摄记录，请重新选择车型。', action: 'cars' });
          return;
        }
        if (resumeJob.current?.route === route) {
          id = resumeJob.current.id;
        } else {
          const created = await createJob(set, signal);
          if (signal.aborted) return;
          id = created.jobId;
          setJob(created);
          resumeJob.current = { route, id };
        }
      }

      const finished = await pollJob(id, { signal, onUpdate: setJob });
      if (signal.aborted) return;
      if (finished.status === 'succeeded') {
        router.replace({ pathname: '/viewer/[jobId]', params: { jobId: finished.jobId } });
        return;
      }
      resumeJob.current = undefined;
      setFailure(jobFailure(finished));
    }

    void run().catch((error: unknown) => {
      if (signal.aborted) return;
      setFailure({
        action: 'retry',
        message: error instanceof Error ? error.message : '建模请求失败，请稍后重试。',
      });
    });
    return () => controller.abort();
  }, [attempt, captureSet, jobId]);

  const progress = Math.round(Math.max(0, Math.min(job?.progress ?? 0, 1)) * 100);
  const captureCarId = readCaptureSet(captureSet)?.carModelId ?? carId;
  const action = failure?.action === 'retake' && !captureCarId ? 'cars' : failure?.action;

  function handleFailureAction() {
    if (action === 'cars') {
      router.replace('/cars');
    } else if (action === 'retake' && captureCarId) {
      router.replace({
        pathname: '/capture/[carId]',
        params: {
          carId: captureCarId,
          retakeViews: JSON.stringify(failure?.retakeViews),
          ...(captureSet ? { captureSet } : {}),
          ...(car ? { car } : {}),
        },
      });
    } else {
      setFailure(undefined);
      setAttempt((value) => value + 1);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: '车辆建模' }} />
      <View style={styles.screen}>
        <View style={styles.panel}>
          <Text accessibilityRole="header" style={styles.heading}>
            {failure ? '建模未完成' : '正在建模…'}
          </Text>
          {failure ? (
            <>
              <Text accessibilityLiveRegion="polite" style={styles.description}>
                {failure.message}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={handleFailureAction}
                style={styles.button}
              >
                <Text style={styles.buttonLabel}>
                  {action === 'cars' ? '返回选车' : action === 'retake' ? '返回重拍' : '重试'}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.description}>正在使用四个视角的照片生成车辆模型。</Text>
              <View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="建模进度"
                accessibilityValue={{ min: 0, max: 100, now: progress }}
                style={styles.track}
              >
                <View style={[styles.fill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.percent}>{progress}%</Text>
            </>
          )}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F3F5F9',
  },
  panel: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderColor: '#DBE1EC',
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    gap: 14,
  },
  heading: { color: '#102240', fontSize: 26, fontWeight: '700' },
  description: { color: '#495970', fontSize: 16, lineHeight: 24 },
  track: { height: 10, backgroundColor: '#E3EAFA', overflow: 'hidden', borderRadius: 8 },
  fill: { height: '100%', backgroundColor: '#2456CB', borderRadius: 8 },
  percent: { color: '#2456CB', textAlign: 'right', fontSize: 16, fontWeight: '700' },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#2456CB',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  buttonLabel: { color: '#FFFFFF', fontWeight: '700' },
});
