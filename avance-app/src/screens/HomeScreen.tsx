import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Quote, Language, Category } from '../types';
import { QuoteCard } from '../components/QuoteCard';
import { KanjiLogo } from '../components/KanjiLogo';
import { QuoteService } from '../services/QuoteService';
import { StorageService } from '../services/StorageService';
import { t, setLocale } from '../i18n';

interface HomeScreenProps {
  language: Language;
  category: Category;
  onCategoryChange?: (category: Category) => void;
}

export function HomeScreen({ language, category, onCategoryChange }: HomeScreenProps) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(
    async (refreshing = false) => {
      if (refreshing) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        setLocale(language);

        await QuoteService.initialize();

        const [todaysQuote, prefs, newStreak] = await Promise.all([
          QuoteService.getTodaysQuote(category),
          StorageService.getPreferences(),
          StorageService.updateStreak(),
        ]);

        setQuote(todaysQuote);
        setBookmarks(prefs.bookmarks);
        setStreak(newStreak);
      } catch (err) {
        console.error('[HomeScreen] loadData error:', err);
        setError(t('common.error'));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [language, category]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleBookmark = useCallback(async (quoteId: number) => {
    try {
      const result = await StorageService.toggleBookmark(quoteId);
      setBookmarks(result.bookmarks);
    } catch (err) {
      console.error('[HomeScreen] handleToggleBookmark error:', err);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    loadData(true);
  }, [loadData]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
        <View style={styles.loadingContainer}>
          <KanjiLogo size="large" color="#C9A84C" showGlow />
          <ActivityIndicator color="#C9A84C" size="large" style={styles.spinner} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#C9A84C"
            colors={['#C9A84C']}
            progressBackgroundColor="#1A1A1A"
          />
        }
      >
        {/* Top header */}
        <View style={styles.topHeader}>
          <View style={styles.headerLeft}>
            <KanjiLogo size="small" color="#C9A84C" />
            <Text style={styles.appTitle}>{t('app.name')}</Text>
          </View>
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString(
                language === 'pt'
                  ? 'pt-BR'
                  : language === 'es'
                  ? 'es-ES'
                  : language === 'ja'
                  ? 'ja-JP'
                  : 'en-US',
                { weekday: 'short', month: 'short', day: 'numeric' }
              )}
            </Text>
          </View>
        </View>

        {/* Section label */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>{t('home.dailyQuote')}</Text>
          <View style={styles.sectionLine} />
        </View>

        {/* Quote card */}
        {quote ? (
          <QuoteCard
            quote={quote}
            language={language}
            isBookmarked={bookmarks.includes(quote.id)}
            onToggleBookmark={handleToggleBookmark}
            streak={streak}
          />
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No quote found for today.</Text>
          </View>
        )}

        {/* Bottom kanji watermark */}
        <View style={styles.watermarkContainer}>
          <Text style={styles.watermarkKanji}>進</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  spinner: {
    marginTop: 8,
  },
  loadingText: {
    color: '#888888',
    fontSize: 14,
  },
  // Error
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    textAlign: 'center',
  },
  // Header
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appTitle: {
    color: '#F0F0F0',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1,
  },
  dateContainer: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  dateText: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '500',
  },
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    gap: 12,
  },
  sectionLabel: {
    color: '#C9A84C',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#2A2A2A',
  },
  // Empty state
  emptyCard: {
    marginHorizontal: 20,
    padding: 40,
    backgroundColor: '#161616',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666666',
    fontSize: 16,
  },
  // Watermark
  watermarkContainer: {
    alignItems: 'center',
    marginTop: 40,
    opacity: 0.06,
  },
  watermarkKanji: {
    fontSize: 120,
    color: '#C9A84C',
    fontWeight: '300',
  },
});
