import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { BodyType, CarModel } from '@/domain/types';

import { getCarCover, listCarModels } from './catalog';

const bodyLabels: Record<BodyType, string> = {
  sedan: '轿车',
  suv: 'SUV',
  hatchback: '掀背',
};
const filterOptions = ['all', 'sedan', 'suv', 'hatchback'] as const;
type Filter = (typeof filterOptions)[number];

export function CarGrid({ onSelect }: { onSelect: (car: CarModel) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const cars = listCarModels().filter((car) => filter === 'all' || car.bodyType === filter);

  return (
    <View style={styles.container}>
      <View accessibilityLabel="筛选车身类型" style={styles.filters}>
        {filterOptions.map((option) => {
          const selected = option === filter;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={option}
              onPress={() => setFilter(option)}
              style={[styles.filter, selected && styles.selectedFilter]}
            >
              <Text style={[styles.filterLabel, selected && styles.selectedFilterLabel]}>
                {option === 'all' ? '全部' : bodyLabels[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        data={cars}
        keyExtractor={(car) => car.id}
        numColumns={2}
        renderItem={({ item: car }) => {
          const name = `${car.brand} ${car.name} ${car.year}`;

          return (
            <Pressable
              accessibilityHint={`${bodyLabels[car.bodyType]}，打开拍照引导`}
              accessibilityLabel={name}
              accessibilityRole="button"
              onPress={() => onSelect(car)}
              style={({ pressed }) => [styles.card, pressed && styles.pressedCard]}
            >
              <View style={styles.cover}>
                <Image resizeMode="cover" source={getCarCover(car.id)} style={styles.coverImage} />
              </View>
              <View style={styles.details}>
                <Text style={styles.model}>{name}</Text>
                <Text style={styles.bodyType}>{bodyLabels[car.bodyType]}</Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f7' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  filter: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 60,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: '#e4e9eb',
  },
  selectedFilter: { backgroundColor: '#244357' },
  filterLabel: { color: '#354b56', fontSize: 14, fontWeight: '600' },
  selectedFilterLabel: { color: '#fff' },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  row: { gap: 12 },
  card: {
    width: '48%',
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: '#fff',
    borderColor: '#dce3e6',
    borderWidth: 1,
  },
  pressedCard: { opacity: 0.76 },
  cover: { width: '100%', aspectRatio: 1.45, backgroundColor: '#e9edef' },
  coverImage: { width: '100%', height: '100%' },
  details: { padding: 12, gap: 6 },
  model: { color: '#1e3340', fontSize: 16, fontWeight: '700' },
  bodyType: { color: '#4e6571', fontSize: 13, fontWeight: '500' },
});
