import { VIEW_ANGLES, type CaptureSet, type CapturedPhoto, type ViewAngle } from './types';

/** 下一张该拍的视角；4 张都拍完返回 null。 */
export function nextView(set: CaptureSet): ViewAngle | null {
  return VIEW_ANGLES.find((v) => !set.photos[v]) ?? null;
}

export function isComplete(set: CaptureSet): boolean {
  return nextView(set) === null;
}

export function withPhoto(set: CaptureSet, photo: CapturedPhoto): CaptureSet {
  return { ...set, photos: { ...set.photos, [photo.view]: photo } };
}

/** 重拍：移除指定视角，nextView 会回到它（若它是最早缺失的）。 */
export function withoutPhoto(set: CaptureSet, view: ViewAngle): CaptureSet {
  const photos = { ...set.photos };
  delete photos[view];
  return { ...set, photos };
}
