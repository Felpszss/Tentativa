import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface KanjiLogoProps {
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  color?: string;
  showGlow?: boolean;
}

const SIZE_MAP = {
  small: 40,
  medium: 64,
  large: 100,
  xlarge: 160,
};

export function KanjiLogo({ size = 'large', color = '#C9A84C', showGlow = false }: KanjiLogoProps) {
  const fontSize = SIZE_MAP[size];

  return (
    <View style={[styles.container, showGlow && styles.glowContainer]}>
      <Text
        style={[
          styles.kanji,
          { fontSize, color },
          showGlow && { textShadowColor: color, textShadowRadius: 20 },
        ]}
      >
        進
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowContainer: {
    // Subtle outer glow via shadow
    shadowColor: '#C9A84C',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 8,
  },
  kanji: {
    fontWeight: '300',
    letterSpacing: 2,
  },
});
