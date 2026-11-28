import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MATERIAL_LABELS } from '@/domain/materials';
import type { MaterialFinish, WrapPattern } from '@/domain/types';

interface WrapPickerProps {
  patterns: WrapPattern[];
  selectedPatternId: string | null;
  finish: MaterialFinish;
  onSelectPattern: (id: string | null) => void;
  onChangeFinish: (finish: MaterialFinish) => void;
}

const FINISHES: MaterialFinish[] = ['gloss', 'matte'];

export function WrapPicker({
  patterns,
  selectedPatternId,
  finish,
  onSelectPattern,
  onChangeFinish,
}: WrapPickerProps) {
  return (
    <View style={styles.panel}>
      <Text style={styles.heading}>拉花图案</Text>
      <ScrollView
        accessibilityRole="radiogroup"
        accessibilityLabel="拉花图案"
        horizontal
        contentContainerStyle={styles.patterns}
      >
        {[null, ...patterns].map((pattern) => {
          const id = pattern?.id ?? null;
          const name = pattern?.name ?? '原车';
          const checked = id === selectedPatternId;

          return (
            <Pressable
              key={id ?? 'original'}
              accessibilityRole="radio"
              aria-checked={checked}
              accessibilityLabel={name}
              onPress={() => onSelectPattern(id)}
              style={[styles.pattern, checked && styles.patternSelected]}
            >
              {pattern ? (
                <Image source={{ uri: pattern.thumbnail }} style={styles.thumbnail} />
              ) : (
                <View style={[styles.thumbnail, styles.originalThumbnail]}>
                  <View style={styles.originalMark} />
                </View>
              )}
              <Text
                numberOfLines={1}
                style={[styles.patternLabel, checked && styles.selectedLabel]}
              >
                {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.heading}>材质</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="材质" style={styles.segments}>
        {FINISHES.map((option) => {
          const checked = finish === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              aria-checked={checked}
              onPress={() => onChangeFinish(option)}
              style={[styles.segment, checked && styles.segmentSelected]}
            >
              <Text style={[styles.segmentLabel, checked && styles.selectedLabel]}>
                {MATERIAL_LABELS[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: '#151A22',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 12,
    paddingVertical: 20,
  },
  heading: {
    color: '#F1F4F8',
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 20,
  },
  patterns: {
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 6,
  },
  pattern: {
    width: 103,
    padding: 5,
    backgroundColor: '#202733',
    borderColor: '#344052',
    borderRadius: 10,
    borderWidth: 2,
  },
  patternSelected: {
    borderColor: '#83DFCB',
    backgroundColor: '#283D40',
  },
  thumbnail: {
    width: '100%',
    height: 56,
    backgroundColor: '#344052',
    borderRadius: 5,
  },
  originalThumbnail: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  originalMark: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderColor: '#BBC8DC',
    borderWidth: 2,
  },
  patternLabel: {
    color: '#D0D8E4',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 5,
    textAlign: 'center',
  },
  selectedLabel: {
    color: '#D9FFF6',
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
    marginHorizontal: 20,
    backgroundColor: '#202733',
    borderRadius: 10,
    padding: 4,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 7,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  segmentSelected: {
    backgroundColor: '#315452',
  },
  segmentLabel: {
    color: '#BCC8D9',
    fontSize: 14,
    fontWeight: '700',
  },
});
