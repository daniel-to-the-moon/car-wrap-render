import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking, View } from 'react-native';

import type { CaptureSet } from '@/domain/types';

import { CaptureGuide } from './CaptureGuide';
import type { CaptureCamera } from './camera-types';

function makeCamera(available = true): CaptureCamera {
  return {
    available,
    Preview: View,
    takePhoto: jest.fn(async () => ({ uri: 'file:///capture.jpg', width: 800, height: 600 })),
  };
}

describe('CaptureGuide', () => {
  it('reviews four captures and lets the user individually retake a photo', async () => {
    const onComplete = jest.fn();
    const camera = makeCamera();
    await render(
      <CaptureGuide
        initialSet={{ carModelId: 'sample', photos: {} }}
        camera={camera}
        onComplete={onComplete}
      />,
    );

    for (const [index, label] of ['前方', '左侧', '后方', '右侧'].entries()) {
      expect(screen.getByText(`${index + 1}/4 ${label}`)).toBeOnTheScreen();
      await fireEvent.press(screen.getByRole('button', { name: '拍照' }));
      await screen.findByLabelText(`${label}照片预览`);
      await fireEvent.press(
        screen.getByRole('button', { name: index === 3 ? '查看总览' : '下一张' }),
      );
    }

    expect(screen.getByText('四视图总览')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '重拍左侧' }));
    expect(screen.getByText('2/4 左侧')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '拍照' }));
    await screen.findByLabelText('左侧照片预览');
    await fireEvent.press(screen.getByRole('button', { name: '重拍' }));
    expect(screen.getByRole('button', { name: '拍照' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '拍照' }));
    await screen.findByLabelText('左侧照片预览');
    await fireEvent.press(screen.getByRole('button', { name: '查看总览' }));
    await fireEvent.press(screen.getByRole('button', { name: '开始建模' }));

    const [set] = onComplete.mock.calls[0] as [CaptureSet];
    expect(set.carModelId).toBe('sample');
    expect(Object.keys(set.photos).sort()).toEqual(['front', 'left', 'rear', 'right']);
    expect(camera.takePhoto).toHaveBeenCalledTimes(6);
  });

  it('shows a settings shortcut when camera permission is denied', async () => {
    const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    await render(
      <CaptureGuide
        initialSet={{ carModelId: 'sample', photos: {} }}
        camera={{
          ...makeCamera(false),
          permissionMessage: '相机权限未开启',
        }}
        onComplete={jest.fn()}
      />,
    );

    expect(screen.getByText('相机权限未开启')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '去设置' }));
    expect(settings).toHaveBeenCalledTimes(1);
    settings.mockRestore();
  });
});
