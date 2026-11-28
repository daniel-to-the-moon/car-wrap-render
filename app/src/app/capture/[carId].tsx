import { router, Stack, useLocalSearchParams } from 'expo-router';

import { withoutPhoto } from '@/domain/capture';
import { VIEW_ANGLES, type CaptureSet, type CarModel } from '@/domain/types';
import { CaptureGuide } from '@/features/capture/CaptureGuide';
import { getOutlineSource } from '@/features/capture/outline-assets';
import { useCaptureCamera } from '@/features/capture/useCaptureCamera';

function parseParam<T>(value?: string): T | undefined {
  try {
    return value ? (JSON.parse(value) as T) : undefined;
  } catch {
    return undefined;
  }
}

export default function CaptureRoute() {
  const { carId, car, captureSet, retakeViews } = useLocalSearchParams<{
    carId: string;
    car?: string;
    captureSet?: string;
    retakeViews?: string;
  }>();
  const camera = useCaptureCamera();
  const manifest = parseParam<CarModel>(car);
  const model = manifest?.id === carId ? manifest : undefined;
  const priorSet = parseParam<CaptureSet>(captureSet);
  const angles = parseParam<unknown>(retakeViews);
  const acceptedSet: CaptureSet =
    priorSet?.carModelId === carId && priorSet.photos
      ? priorSet
      : { carModelId: carId, photos: {} };
  const initialSet = VIEW_ANGLES.reduce(
    (set, view) => (Array.isArray(angles) && angles.includes(view) ? withoutPhoto(set, view) : set),
    acceptedSet,
  );

  function complete(set: CaptureSet) {
    router.replace({
      // This route is provided by the separate reconstruction task.
      pathname: '/reconstruct/[jobId]',
      params: { jobId: 'new', carId, captureSet: JSON.stringify(set), ...(car ? { car } : {}) },
    });
  }

  return (
    <>
      <Stack.Screen options={{ title: '车辆拍照' }} />
      <CaptureGuide
        key={JSON.stringify([carId, captureSet, retakeViews])}
        carName={model && `${model.brand} ${model.name}`}
        initialSet={initialSet}
        camera={camera}
        outlineFor={(view) => getOutlineSource(model, view)}
        onComplete={complete}
      />
    </>
  );
}
