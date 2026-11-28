import { Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { PosterContent } from '@/features/poster/input';

export function PosterScreen({
  content,
  showFixture,
}: {
  content: PosterContent | null;
  showFixture: boolean;
}) {
  const [poster, setPoster] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const actionInProgress = useRef(false);
  const canRender = Platform.OS === 'ios' || Platform.OS === 'android';

  useEffect(() => {
    if (!canRender || (!content && !showFixture)) return;
    let active = true;
    void (async () => {
      try {
        const { exportPoster, getPosterFixture } = await import('@/features/poster/export-poster');
        if (!active) return;
        const source = content ?? (await getPosterFixture());
        if (!active) return;
        const uri = await exportPoster(source);
        if (active) setPoster(uri);
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : '生成海报失败。');
      }
    })();
    return () => {
      active = false;
    };
  }, [canRender, content, retry, showFixture]);

  async function runPosterAction(action: 'save' | 'share') {
    if (!poster || actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const { savePoster, sharePoster } = await import('@/features/poster/export-poster');
      if (action === 'save') {
        await savePoster(poster);
        setNotice('海报已保存到相册。');
      } else {
        await sharePoster(poster);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '导出海报失败。');
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  const unavailable = !canRender
    ? '请在 iOS 或 Android 应用中生成海报。'
    : !content && !showFixture
      ? '缺少车辆渲染图。请返回 3D 浏览页重新生成海报。'
      : null;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: '海报' }} />
      {unavailable ? (
        <Text style={styles.notice}>{unavailable}</Text>
      ) : poster ? (
        <>
          <Image
            accessibilityLabel="拉花海报预览"
            source={{ uri: poster }}
            resizeMode="contain"
            style={styles.poster}
          />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              style={styles.primary}
              disabled={busy}
              onPress={() => void runPosterAction('save')}
            >
              <Text style={styles.primaryLabel}>保存到相册</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={styles.secondary}
              disabled={busy}
              onPress={() => void runPosterAction('share')}
            >
              <Text style={styles.text}>分享</Text>
            </Pressable>
          </View>
          {notice && (
            <Text accessibilityLiveRegion="polite" style={styles.notice}>
              {notice}
            </Text>
          )}
        </>
      ) : notice ? (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            {notice}
          </Text>
          <Pressable
            accessibilityRole="button"
            style={styles.primary}
            onPress={() => {
              setNotice(null);
              setRetry((attempt) => attempt + 1);
            }}
          >
            <Text style={styles.primaryLabel}>重新生成</Text>
          </Pressable>
        </>
      ) : (
        <View style={styles.loading}>
          <ActivityIndicator accessibilityLabel="正在生成海报" color="#AD351E" />
          <Text style={styles.notice}>正在生成海报…</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, alignItems: 'center', padding: 20, gap: 16, backgroundColor: '#F4EEE1' },
  poster: { width: '100%', maxWidth: 420, aspectRatio: 9 / 16 },
  actions: { width: '100%', maxWidth: 420, flexDirection: 'row', gap: 12 },
  primary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    minHeight: 48,
    paddingHorizontal: 20,
    backgroundColor: '#AD351E',
    borderRadius: 8,
  },
  secondary: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#AD351E',
    paddingHorizontal: 26,
    borderRadius: 8,
  },
  primaryLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  text: { color: '#1D2220', fontSize: 16, fontWeight: '600' },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  notice: { color: '#565851', fontSize: 15 },
});
