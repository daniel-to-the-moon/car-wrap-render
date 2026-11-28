import { Link, Stack } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: '拉花实时渲染' }} />
      <Text style={styles.title}>拍 4 张照片，看你的车贴上拉花</Text>
      <Link href="/cars" asChild>
        <Pressable style={styles.start}>
          <Text style={styles.startLabel}>开始</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 },
  title: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  start: {
    borderRadius: 22,
    paddingHorizontal: 28,
    paddingVertical: 12,
    backgroundColor: '#244357',
  },
  startLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
