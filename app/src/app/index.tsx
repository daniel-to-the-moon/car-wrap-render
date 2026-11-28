import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

/** 首页占位。选车型页面见 Issue「选车型页面」，路由为 /cars。 */
export default function Home() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: '拉花实时渲染' }} />
      <Text style={styles.title}>拍 4 张照片，看你的车贴上拉花</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
});
