import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { Category } from '../types';
import { KanjiLogo } from '../components/KanjiLogo';
import { CategoryPicker } from '../components/CategoryPicker';
import { StorageService } from '../services/StorageService';
import { t } from '../i18n';

interface OnboardingScreenProps {
  onComplete: (category: Category) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState<'splash' | 'category'>('splash');
  const [selectedCategory, setSelectedCategory] = useState<Category>('superacao');
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-advance to category step after 2.5 seconds
    const timer = setTimeout(() => {
      transitionToCategory();
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const transitionToCategory = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -40,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep('category');
      slideAnim.setValue(40);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [fadeAnim, slideAnim]);

  const handleContinue = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      await StorageService.setSelectedCategory(selectedCategory);
      await StorageService.setHasOnboarded(true);
      onComplete(selectedCategory);
    } catch (error) {
      console.error('[OnboardingScreen] handleContinue error:', error);
      onComplete(selectedCategory);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, onComplete, isLoading]);

  if (step === 'splash') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
        <View style={styles.splashContainer}>
          <Animated.View
            style={[
              styles.splashContent,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <KanjiLogo size="xlarge" color="#C9A84C" showGlow />
            <View style={styles.splashTextContainer}>
              <Text style={styles.appName}>{t('app.name')}</Text>
              <Text style={styles.appTagline}>{t('app.tagline')}</Text>
            </View>
          </Animated.View>

          <View style={styles.dotsContainer}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      <Animated.View
        style={[
          styles.categoryContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Logo header */}
        <View style={styles.categoryHeader}>
          <KanjiLogo size="medium" color="#C9A84C" />
          <Text style={styles.categoryTitle}>{t('onboarding.title')}</Text>
          <Text style={styles.categorySubtitle}>{t('onboarding.subtitle')}</Text>
        </View>

        {/* Mood question */}
        <Text style={styles.moodQuestion}>{t('onboarding.selectMood')}</Text>

        {/* Category picker */}
        <View style={styles.pickerWrapper}>
          <CategoryPicker
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
            showDescriptions
            layout="vertical"
          />
        </View>

        {/* Continue button */}
        <TouchableOpacity
          style={[styles.continueBtn, isLoading && styles.continueBtnDisabled]}
          onPress={handleContinue}
          activeOpacity={0.8}
          disabled={isLoading}
        >
          <Text style={styles.continueBtnText}>
            {isLoading ? t('common.loading') : t('onboarding.continue')}
          </Text>
        </TouchableOpacity>

        <View style={styles.dotsContainer}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  // Splash step
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashContent: {
    alignItems: 'center',
    gap: 24,
  },
  splashTextContainer: {
    alignItems: 'center',
    gap: 8,
  },
  appName: {
    color: '#F0F0F0',
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 2,
  },
  appTagline: {
    color: '#888888',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  // Category step
  categoryContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  categoryHeader: {
    alignItems: 'center',
    marginBottom: 28,
    gap: 10,
  },
  categoryTitle: {
    color: '#F0F0F0',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  categorySubtitle: {
    color: '#888888',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  moodQuestion: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerWrapper: {
    flex: 1,
  },
  continueBtn: {
    backgroundColor: '#C9A84C',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  continueBtnDisabled: {
    opacity: 0.6,
  },
  continueBtnText: {
    color: '#0D0D0D',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  // Dots
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#333333',
  },
  dotActive: {
    backgroundColor: '#C9A84C',
    width: 18,
  },
});
