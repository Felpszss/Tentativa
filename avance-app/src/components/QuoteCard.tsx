import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  Platform,
  Alert,
} from 'react-native';
import { Quote, Language } from '../types';
import { t } from '../i18n';

const CATEGORY_COLORS: Record<string, string> = {
  superacao: '#E8A045',
  disciplina: '#5B9BD5',
  luto: '#9B7EC8',
  lideranca: '#C9A84C',
  amizade: '#E87EA1',
};

const CATEGORY_LABELS: Record<string, string> = {
  superacao: 'categories.superacao',
  disciplina: 'categories.disciplina',
  luto: 'categories.luto',
  lideranca: 'categories.lideranca',
  amizade: 'categories.amizade',
};

interface QuoteCardProps {
  quote: Quote;
  language: Language;
  isBookmarked: boolean;
  onToggleBookmark: (quoteId: number) => void;
  streak?: number;
}

function getQuoteText(quote: Quote, language: Language): string {
  switch (language) {
    case 'pt':
      return quote.quote_pt;
    case 'en':
      return quote.quote_en;
    case 'es':
      return quote.quote_es;
    case 'ja':
      return quote.quote_ja;
    default:
      return quote.quote_en;
  }
}

export function QuoteCard({
  quote,
  language,
  isBookmarked,
  onToggleBookmark,
  streak = 0,
}: QuoteCardProps) {
  const quoteText = getQuoteText(quote, language);
  const categoryColor = CATEGORY_COLORS[quote.category] ?? '#C9A84C';
  const categoryLabel = t(CATEGORY_LABELS[quote.category] ?? 'categories.superacao');

  const handleShare = useCallback(async () => {
    try {
      const shareText = `"${quoteText}"\n\n— ${quote.character}, ${quote.anime}\n\n進 Avance! App`;
      await Share.share({
        message: shareText,
        title: 'Avance! Daily Quote',
      });
    } catch (error) {
      if (error instanceof Error && error.message !== 'User did not share') {
        Alert.alert('Error', 'Unable to share quote.');
      }
    }
  }, [quoteText, quote.character, quote.anime]);

  const handleBookmark = useCallback(() => {
    onToggleBookmark(quote.id);
  }, [onToggleBookmark, quote.id]);

  return (
    <View style={styles.container}>
      {/* Header: kanji + streak */}
      <View style={styles.header}>
        <Text style={styles.kanjiSmall}>進</Text>
        {streak > 0 && (
          <View style={styles.streakBadge}>
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakText}>
              {streak} {streak === 1 ? t('home.day') : t('home.days')}
            </Text>
          </View>
        )}
      </View>

      {/* Category badge */}
      <View style={styles.categoryRow}>
        <View style={[styles.categoryBadge, { borderColor: categoryColor }]}>
          <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
          <Text style={[styles.categoryText, { color: categoryColor }]}>
            {categoryLabel}
          </Text>
        </View>
      </View>

      {/* Quote text */}
      <View style={styles.quoteContainer}>
        <Text style={styles.openQuote}>"</Text>
        <Text style={styles.quoteText}>{quoteText}</Text>
        <Text style={styles.closeQuote}>"</Text>
      </View>

      {/* Author */}
      <View style={styles.authorContainer}>
        <View style={styles.authorLine} />
        <View style={styles.authorInfo}>
          <Text style={styles.characterName}>{quote.character}</Text>
          <Text style={styles.animeName}>
            {t('home.from')} {quote.anime}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, isBookmarked && styles.actionBtnActive]}
          onPress={handleBookmark}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>{isBookmarked ? '⭐' : '☆'}</Text>
          <Text
            style={[styles.actionLabel, isBookmarked && styles.actionLabelActive]}
          >
            {isBookmarked ? t('home.bookmarked') : t('home.bookmark')}
          </Text>
        </TouchableOpacity>

        <View style={styles.actionDivider} />

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>↗</Text>
          <Text style={styles.actionLabel}>{t('home.share')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161616',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 24,
    marginHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  kanjiSmall: {
    fontSize: 28,
    color: '#C9A84C',
    fontWeight: '300',
    opacity: 0.7,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(201, 168, 76, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  streakFire: {
    fontSize: 14,
  },
  streakText: {
    color: '#C9A84C',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryRow: {
    marginBottom: 20,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  quoteContainer: {
    marginBottom: 24,
    position: 'relative',
  },
  openQuote: {
    fontSize: 48,
    color: '#C9A84C',
    lineHeight: 40,
    fontWeight: '700',
    opacity: 0.4,
    marginBottom: -8,
  },
  quoteText: {
    color: '#F0F0F0',
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
    fontStyle: 'italic',
  },
  closeQuote: {
    fontSize: 48,
    color: '#C9A84C',
    lineHeight: 40,
    fontWeight: '700',
    opacity: 0.4,
    textAlign: 'right',
    marginTop: -8,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  authorLine: {
    width: 3,
    height: 40,
    backgroundColor: '#C9A84C',
    borderRadius: 2,
    opacity: 0.6,
  },
  authorInfo: {
    flex: 1,
  },
  characterName: {
    color: '#CCCCCC',
    fontSize: 16,
    fontWeight: '700',
  },
  animeName: {
    color: '#666666',
    fontSize: 13,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#222222',
    paddingTop: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnActive: {
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
  },
  actionIcon: {
    fontSize: 18,
    color: '#888888',
  },
  actionLabel: {
    color: '#888888',
    fontSize: 14,
    fontWeight: '500',
  },
  actionLabelActive: {
    color: '#C9A84C',
  },
  actionDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#2A2A2A',
  },
});
