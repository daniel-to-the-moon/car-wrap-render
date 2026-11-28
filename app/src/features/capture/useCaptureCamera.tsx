import { View } from 'react-native';

import type { CaptureCamera } from './camera-types';

export function useCaptureCamera(): CaptureCamera {
  return {
    available: false,
    permissionMessage: '请使用 iOS 或 Android 应用拍照。',
    Preview: View,
    takePhoto: async () => {
      throw new Error('此设备不支持拍照。');
    },
  };
}
