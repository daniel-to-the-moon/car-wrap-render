import type { Asset } from 'expo-asset';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isComplete, nextView, withPhoto, withoutPhoto } from '@/domain/capture';
import { VIEW_ANGLES, type CaptureSet, type CapturedPhoto, type ViewAngle } from '@/domain/types';

import type { CaptureCamera } from './camera-types';
import { VehicleOutline } from './outline';

const viewNames: Record<ViewAngle, string> = {
  front: '前方',
  left: '左侧',
  rear: '后方',
  right: '右侧',
};

type Props = {
  initialSet: CaptureSet;
  camera: CaptureCamera;
  onComplete: (set: CaptureSet) => void;
  carName?: string;
  outlineFor?: (view: ViewAngle) => string | Asset | undefined;
};

export function CaptureGuide({ initialSet, camera, onComplete, carName, outlineFor }: Props) {
  const [set, setCaptureSet] = useState(initialSet);
  const [preview, setPreview] = useState<CapturedPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const view = preview?.view ?? nextView(set);
  const complete = isComplete(set);
  const CameraPreview = camera.Preview;

  async function takePhoto(view: ViewAngle) {
    setBusy(true);
    setError(undefined);
    try {
      const photo = await camera.takePhoto();
      setPreview({ ...photo, view });
    } catch {
      setError('拍照失败，请重试。');
    } finally {
      setBusy(false);
    }
  }

  function retake(view: ViewAngle) {
    setError(undefined);
    setCaptureSet(withoutPhoto(set, view));
    setPreview(null);
  }

  function approve(photo: CapturedPhoto) {
    setCaptureSet(withPhoto(set, photo));
    setPreview(null);
  }

  async function requestPermission() {
    try {
      await camera.requestPermission?.();
    } catch {
      setError('无法申请相机权限，请前往系统设置。');
    }
  }

  async function openSettings() {
    try {
      await Linking.openSettings();
    } catch {
      setError('请在设备的系统设置中开启相机权限。');
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        {carName ? <Text style={styles.car}>{carName}</Text> : null}
        {complete ? (
          <>
            <Text accessibilityRole="header" style={styles.title}>
              四视图总览
            </Text>
            <View style={styles.grid}>
              {VIEW_ANGLES.map((angle) => (
                <View key={angle} style={styles.tile}>
                  <Image
                    accessibilityLabel={`${viewNames[angle]}缩略图`}
                    source={{ uri: set.photos[angle]?.uri }}
                    style={styles.thumbnail}
                  />
                  <Action
                    label={`重拍${viewNames[angle]}`}
                    onPress={() => retake(angle)}
                    secondary
                  />
                </View>
              ))}
            </View>
            <Action label="开始建模" onPress={() => onComplete(set)} />
          </>
        ) : view ? (
          <>
            <Text accessibilityRole="header" style={styles.title}>
              {`${VIEW_ANGLES.indexOf(view) + 1}/4 ${viewNames[view]}`}
            </Text>
            {preview || camera.available ? (
              <>
                <View style={styles.camera}>
                  {preview ? (
                    <Image
                      accessibilityLabel={`${viewNames[view]}照片预览`}
                      source={{ uri: preview.uri }}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                  ) : (
                    <>
                      <CameraPreview />
                      <VehicleOutline key={view} view={view} source={outlineFor?.(view)} />
                    </>
                  )}
                </View>
                {preview ? (
                  <View style={styles.actions}>
                    <Action label="重拍" onPress={() => retake(view)} secondary />
                    <Action
                      label={isComplete(withPhoto(set, preview)) ? '查看总览' : '下一张'}
                      onPress={() => approve(preview)}
                    />
                  </View>
                ) : (
                  <>
                    <Text style={styles.description}>将车辆对准轮廓，尽量让整车入镜。</Text>
                    <Action
                      label={busy ? '拍摄中…' : '拍照'}
                      disabled={busy || camera.ready === false}
                      onPress={() => void takePhoto(view)}
                    />
                  </>
                )}
              </>
            ) : (
              <View style={styles.permission}>
                <Text style={styles.title}>{camera.permissionMessage}</Text>
                <Text style={styles.description}>拍摄车辆的四个视角，用于生成 3D 模型。</Text>
                {camera.requestPermission ? (
                  <Action label="允许使用相机" onPress={() => void requestPermission()} />
                ) : null}
                <Action label="去设置" onPress={() => void openSettings()} secondary />
              </View>
            )}
          </>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Action({
  label,
  onPress,
  secondary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, secondary && styles.secondary, disabled && styles.disabled]}
    >
      <Text style={[styles.buttonLabel, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#111820' },
  content: { gap: 16, padding: 20, width: '100%', maxWidth: 520, alignSelf: 'center' },
  car: { color: '#b8c9d2', fontSize: 15, fontWeight: '500' },
  title: { color: '#f7fafb', fontSize: 27, fontWeight: '700' },
  description: { color: '#c3ced4', fontSize: 15, lineHeight: 22 },
  error: { color: '#ffb3ab', fontSize: 15 },
  camera: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: '#222f38',
    overflow: 'hidden',
    borderRadius: 16,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  permission: { backgroundColor: '#222f38', borderRadius: 16, padding: 20, gap: 16 },
  button: {
    backgroundColor: '#b3ebd3',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    minHeight: 48,
    borderRadius: 10,
  },
  buttonLabel: { color: '#10241d', fontWeight: '700', fontSize: 16 },
  secondary: { backgroundColor: '#293b46' },
  secondaryLabel: { color: '#edf7fb' },
  disabled: { opacity: 0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
  tile: { width: '48%', gap: 8 },
  thumbnail: { backgroundColor: '#222f38', aspectRatio: 4 / 3, borderRadius: 10 },
});
