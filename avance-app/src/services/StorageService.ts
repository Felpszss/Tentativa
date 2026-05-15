import AsyncStorage from '@react-native-async-storage/async-storage';
import { Category, Language, UserPreferences } from '../types';

const STORAGE_KEYS = {
  SELECTED_CATEGORY: 'selectedCategory',
  SELECTED_LANGUAGE: 'selectedLanguage',
  LAST_QUOTE_DATE: 'lastQuoteDate',
  STREAK: 'streak',
  BOOKMARKS: 'bookmarks',
  NOTIFICATION_TIME: 'notificationTime',
  HAS_ONBOARDED: 'hasOnboarded',
} as const;

const DEFAULT_PREFERENCES: UserPreferences = {
  selectedCategory: 'superacao',
  selectedLanguage: 'pt',
  lastQuoteDate: null,
  streak: 0,
  bookmarks: [],
  notificationTime: '08:00',
  hasOnboarded: false,
};

export const StorageService = {
  async getPreferences(): Promise<UserPreferences> {
    try {
      const keys = Object.values(STORAGE_KEYS);
      const pairs = await AsyncStorage.multiGet(keys);

      const data: Partial<UserPreferences> = {};

      for (const [key, value] of pairs) {
        if (value === null) continue;

        switch (key) {
          case STORAGE_KEYS.SELECTED_CATEGORY:
            data.selectedCategory = value as Category;
            break;
          case STORAGE_KEYS.SELECTED_LANGUAGE:
            data.selectedLanguage = value as Language;
            break;
          case STORAGE_KEYS.LAST_QUOTE_DATE:
            data.lastQuoteDate = value;
            break;
          case STORAGE_KEYS.STREAK:
            data.streak = parseInt(value, 10) || 0;
            break;
          case STORAGE_KEYS.BOOKMARKS:
            try {
              data.bookmarks = JSON.parse(value) as number[];
            } catch {
              data.bookmarks = [];
            }
            break;
          case STORAGE_KEYS.NOTIFICATION_TIME:
            data.notificationTime = value;
            break;
          case STORAGE_KEYS.HAS_ONBOARDED:
            data.hasOnboarded = value === 'true';
            break;
        }
      }

      return { ...DEFAULT_PREFERENCES, ...data };
    } catch (error) {
      console.error('[StorageService] getPreferences error:', error);
      return DEFAULT_PREFERENCES;
    }
  },

  async setSelectedCategory(category: Category): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_CATEGORY, category);
  },

  async setSelectedLanguage(language: Language): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_LANGUAGE, language);
  },

  async setLastQuoteDate(date: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_QUOTE_DATE, date);
  },

  async setStreak(streak: number): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.STREAK, streak.toString());
  },

  async getBookmarks(): Promise<number[]> {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      if (!value) return [];
      return JSON.parse(value) as number[];
    } catch {
      return [];
    }
  },

  async addBookmark(quoteId: number): Promise<number[]> {
    const bookmarks = await this.getBookmarks();
    if (!bookmarks.includes(quoteId)) {
      const updated = [...bookmarks, quoteId];
      await AsyncStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(updated));
      return updated;
    }
    return bookmarks;
  },

  async removeBookmark(quoteId: number): Promise<number[]> {
    const bookmarks = await this.getBookmarks();
    const updated = bookmarks.filter((id) => id !== quoteId);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(updated));
    return updated;
  },

  async toggleBookmark(quoteId: number): Promise<{ bookmarks: number[]; isBookmarked: boolean }> {
    const bookmarks = await this.getBookmarks();
    const isCurrentlyBookmarked = bookmarks.includes(quoteId);

    if (isCurrentlyBookmarked) {
      const updated = await this.removeBookmark(quoteId);
      return { bookmarks: updated, isBookmarked: false };
    } else {
      const updated = await this.addBookmark(quoteId);
      return { bookmarks: updated, isBookmarked: true };
    }
  },

  async setNotificationTime(time: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TIME, time);
  },

  async setHasOnboarded(value: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_ONBOARDED, value.toString());
  },

  async updateStreak(): Promise<number> {
    const prefs = await this.getPreferences();
    const today = new Date().toISOString().split('T')[0];

    if (prefs.lastQuoteDate === today) {
      return prefs.streak;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak: number;
    if (prefs.lastQuoteDate === yesterdayStr) {
      newStreak = prefs.streak + 1;
    } else if (prefs.lastQuoteDate === null) {
      newStreak = 1;
    } else {
      newStreak = 1;
    }

    await this.setLastQuoteDate(today);
    await this.setStreak(newStreak);

    return newStreak;
  },

  async resetPreferences(): Promise<void> {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  },
};
