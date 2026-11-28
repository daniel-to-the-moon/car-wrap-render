import { isComplete, nextView, withPhoto, withoutPhoto } from '../capture';
import { VIEW_ANGLES, type CaptureSet, type ViewAngle } from '../types';

const photo = (view: ViewAngle) => ({
  view,
  uri: `file:///${view}.jpg`,
  width: 3024,
  height: 4032,
});

describe('capture sequence', () => {
  const empty: CaptureSet = { carModelId: 'demo-sedan', photos: {} };

  it('walks the four views in order', () => {
    let set = empty;
    for (const view of VIEW_ANGLES) {
      expect(nextView(set)).toBe(view);
      set = withPhoto(set, photo(view));
    }
    expect(nextView(set)).toBeNull();
    expect(isComplete(set)).toBe(true);
  });

  it('returns to a view after retake', () => {
    const full = VIEW_ANGLES.reduce((s, v) => withPhoto(s, photo(v)), empty);
    const retake = withoutPhoto(full, 'rear');
    expect(nextView(retake)).toBe('rear');
    expect(isComplete(retake)).toBe(false);
    expect(full.photos.rear).toBeDefined();
  });
});
