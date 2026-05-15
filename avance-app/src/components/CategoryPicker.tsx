import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Category, CategoryInfo } from '../types';
import { t } from '../i18n';

const CATEGORY_DATA: CategoryInfo[] = [
  { key: 'superacao', emoji: '⚡', labelKey: 'categories.superacao' },
  { key: 'disciplina', emoji: '🎯', labelKey: 'categories.disciplina' },
  { key: 'luto', emoji: '🌙', labelKey: 'categories.luto' },
  { key: 'lideranca', emoji: '👑', labelKey: 'categories.lideranca' },
  { key: 'amizade', emoji: '🌸', labelKey: 'categories.amizade' },
];

interface CategoryPickerProps {
  selectedCategory: Category;
  onSelect: (category: Category) => void;
  showDescriptions?: boolean;
  layout?: 'horizontal' | 'vertical';
}

export function CategoryPicker({
  selectedCategory,
  onSelect,
  showDescriptions = false,
  layout = 'vertical',
}: CategoryPickerProps) {
  if (layout === 'horizontal') {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalContainer}
      >
        {CATEGORY_DATA.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            onPress={() => onSelect(cat.key)}
            style={[
              styles.chipItem,
              selectedCategory === cat.key && styles.chipItemSelected,
            ]}
            activeOpacity={0.7}
          >
            <Text style={styles.chipEmoji}>{cat.emoji}</Text>
            <Text
              style={[
                styles.chipLabel,
                selectedCategory === cat.key && styles.chipLabelSelected,
              ]}
            >
              {t(cat.labelKey)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  return (
    <View style={styles.verticalContainer}>
      {CATEGORY_DATA.map((cat) => (
        <TouchableOpacity
          key={cat.key}
          onPress={() => onSelect(cat.key)}
          style={[
            styles.cardItem,
            selectedCategory === cat.key && styles.cardItemSelected,
          ]}
          activeOpacity={0.7}
        >
          <View style={styles.cardLeft}>
            <View
              style={[
                styles.emojiContainer,
                selectedCategory === cat.key && styles.emojiContainerSelected,
              ]}
            >
              <Text style={styles.cardEmoji}>{cat.emoji}</Text>
            </View>
            <View style={styles.cardText}>
              <Text
                style={[
                  styles.cardLabel,
                  selectedCategory === cat.key && styles.cardLabelSelected,
                ]}
              >
                {t(cat.labelKey)}
              </Text>
              {showDescriptions && (
                <Text style={styles.cardDescription}>
                  {t(`categoryDescriptions.${cat.key}`)}
                </Text>
              )}
            </View>
          </View>
          <View
            style={[
              styles.radioOuter,
              selectedCategory === cat.key && styles.radioOuterSelected,
            ]}
          >
            {selectedCategory === cat.key && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Horizontal chip layout
  horizontalContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  chipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
    gap: 6,
    marginRight: 8,
  },
  chipItemSelected: {
    borderColor: '#C9A84C',
    backgroundColor: 'rgba(201, 168, 76, 0.15)',
  },
  chipEmoji: {
    fontSize: 16,
  },
  chipLabel: {
    color: '#888888',
    fontSize: 13,
    fontWeight: '500',
  },
  chipLabelSelected: {
    color: '#C9A84C',
  },

  // Vertical card layout
  verticalContainer: {
    gap: 12,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  cardItemSelected: {
    borderColor: '#C9A84C',
    backgroundColor: 'rgba(201, 168, 76, 0.08)',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  emojiContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiContainerSelected: {
    backgroundColor: 'rgba(201, 168, 76, 0.2)',
  },
  cardEmoji: {
    fontSize: 22,
  },
  cardText: {
    flex: 1,
  },
  cardLabel: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardLabelSelected: {
    color: '#C9A84C',
  },
  cardDescription: {
    color: '#666666',
    fontSize: 12,
    lineHeight: 16,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#444444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  radioOuterSelected: {
    borderColor: '#C9A84C',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#C9A84C',
  },
});
