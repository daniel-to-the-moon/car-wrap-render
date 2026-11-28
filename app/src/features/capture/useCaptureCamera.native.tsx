import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, StyleSheet } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

import type { CaptureCamera } from './camera-types';

export function useCaptureCamera(): CaptureCamera {
  const camera = useRef<Camera>(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const [canRequest, setCanRequest] = useState(
    () => Camera.getCameraPermissionStatus() === 'not-determined',
  );
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setActive(AppState.currentState === 'active');
      const subscription = AppState.addEventListener('change', (state) => {
        setActive(state === 'active');
        setCanRequest(Camera.getCameraPermissionStatus() === 'not-determined');
      });
      return () => {
        subscription.remove();
        setActive(false);
      };
    }, []),
  );

  const Preview = useCallback(
    () =>
      device && (
        <Camera
          ref={camera}
          device={device}
          isActive={active}
          photo
          onInitialized={() => setReady(true)}
          onStopped={() => setReady(false)}
          onStarted={() => setReady(true)}
          style={StyleSheet.absoluteFill}
        />
      ),
    [active, device],
  );

  return {
    available: hasPermission && Boolean(device),
    permissionMessage: hasPermission ? '未找到后置相机' : '相机权限未开启',
    requestPermission:
      !hasPermission && canRequest
        ? async () => {
            const granted = await requestPermission();
            setCanRequest(Camera.getCameraPermissionStatus() === 'not-determined');
            return granted;
          }
        : undefined,
    ready: ready && active,
    Preview,
    takePhoto: async () => {
      if (!camera.current) {
        throw new Error('相机尚未就绪。');
      }
      const photo = await camera.current.takePhoto();
      setReady(false);
      return { uri: `file://${photo.path}`, width: photo.width, height: photo.height };
    },
  };
}
