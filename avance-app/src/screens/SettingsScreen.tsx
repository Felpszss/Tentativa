import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Category, Language } from '../types';
import { CategoryPicker } from '../components/CategoryPicker';
import { KanjiLogo } from '../components/KanjiLogo';
import { StorageService } from '../services/StorageService';
import { t, setLocale } from '../i18n';

const LANGUAGES: { key: Language; label: string; flag: string }[] = [
  { key: 'pt', label: 'Português', flag: '🇧🇷' },
  { key: 'en', label: 'English', flag: '🇺🇸' },
  { key: 'es', label: 'Español', flag: '🇪🇸' },
  { key: 'ja', label: '日本語', flag: '🇯🇵' },
];

const NOTIFICATION_TIMES = [
  '06:00', '07:00', '08:00', '09:00', '10:00',
  '12:00', '18:00', '20:00', '21:00', '22:00',
];

interface SettingsScreenProps {
  language: Language;
  category: Category;
  notificationTime: string;
  onLanguageChange: (language: Language) => void;
  onCategoryChange: (category: Category) => void;
  onNotificationTimeChange: (time: string) => void;
  onReset: () => void;
}

export function SettingsScreen({
  language,
  category,
  notificationTime,
  onLanguageChange,
  onCategoryChange,
  onNotificationTimeChange,
  onReset,
}: SettingsScreenProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);

  const handleLanguageSelect = useCallback(
    async (lang: Language) => {
      setLocale(lang);
      await StorageService.setSelectedLanguage(lang);
      onLanguageChange(lang);
      setShowLangPicker(false);
    },
    [onLanguageChange]
  );

  const handleCategorySelect = useCallback(
    async (cat: Category) => {
      await StorageService.setSelectedCategory(cat);
      onCategoryChange(cat);
      setShowCategoryPicker(false);
    },
    [onCategoryChange]
  );

  const handleTimeSelect = useCallback(
    async (time: string) => {
      await StorageService.setNotificationTime(time);
      onNotificationTimeChange(time);
      setShowTimePicker(false);
    },
    [onNotificationTimeChange]
  );

  const handleReset = useCallback(() => {
    Alert.alert(
      t('settings.reset'),
      t('settings.resetConfirm'),
      [
        { text: t('settings.no'), style: 'cancel' },
        {
          text: t('settings.yes'),
          style: 'destructive',
          onPress: async () => {
            await StorageService.resetPreferences();
            onReset();
          },
        },
      ]
    );
  }, [onReset]);

  const currentLanguageLabel =
    LANGUAGES.find((l) => l.key === language)?.label ?? 'English';
  const currentLanguageFlag =
    LANGUAGES.find((l) => l.key === language)?.flag ?? '🇺🇸';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <KanjiLogo size="small" color="#C9A84C" />
          <Text style={styles.headerTitle}>{t('settings.title')}</Text>
        </View>

        {/* Language section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => {
              setShowLangPicker(!showLangPicker);
              setShowCategoryPicker(false);
              setShowTimePicker(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.settingIcon}>{currentLanguageFlag}</Text>
            <Text style={styles.settingLabel}>{currentLanguageLabel}</Text>
            <Text style={styles.settingChevron}>
              {showLangPicker ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showLangPicker && (
            <View style={styles.dropdownContainer}>
              {LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.key}
                  style={[
                    styles.dropdownItem,
                    language === lang.key && styles.dropdownItemSelected,
                  ]}
                  onPress={() => handleLanguageSelect(lang.key)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.dropdownFlag}>{lang.flag}</Text>
                  <Text
                    style={[
                      styles.dropdownLabel,
                      language === lang.key && styles.dropdownLabelSelected,
                    ]}
                  >
                    {lang.label}
                  </Text>
                  {language === lang.key && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Category section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.category')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => {
              setShowCategoryPicker(!showCategoryPicker);
              setShowLangPicker(false);
              setShowTimePicker(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.settingIcon}>🗂️</Text>
            <Text style={styles.settingLabel}>
              {t(`categories.${category}`)}
            </Text>
            <Text style={styles.settingChevron}>
              {showCategoryPicker ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showCategoryPicker && (
            <View style={styles.dropdownContainer}>
              <CategoryPicker
                selectedCategory={category}
                onSelect={handleCategorySelect}
                showDescriptions={false}
                layout="vertical"
              />
            </View>
          )}
        </View>

        {/* Notifications section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.notifications')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => {
              setShowTimePicker(!showTimePicker);
              setShowLangPicker(false);
              setShowCategoryPicker(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.settingIcon}>🕐</Text>
            <Text style={styles.settingLabel}>{notificationTime}</Text>
            <Text style={styles.settingChevron}>
              {showTimePicker ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showTimePicker && (
            <View style={styles.timeGrid}>
              {NOTIFICATION_TIMES.map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeChip,
                    notificationTime === time && styles.timeChipSelected,
                  ]}
                  onPress={() => handleTimeSelect(time)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.timeChipText,
                      notificationTime === time && styles.timeChipTextSelected,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* About section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
          <View style={styles.aboutCard}>
            <View style={styles.aboutHeader}>
              <KanjiLogo size="medium" color="#C9A84C" />
              <View style={styles.aboutText}>
                <Text style={styles.aboutTitle}>{t('app.name')}</Text>
                <Text style={styles.aboutVersion}>
                  {t('settings.version')} 1.0.0
                </Text>
              </View>
            </View>
            <Text style={styles.aboutDescription}>
              {t('about.description')}
            </Text>
            <Text style={styles.aboutMadeWith}>{t('about.madeWith')}</Text>
          </View>
        </View>

        {/* Reset */}
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <Text style={styles.resetBtnText}>⚠️ {t('settings.reset')}</Text>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    color: '#F0F0F0',
    fontSize: 24,
    fontWeight: '700',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#C9A84C',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  settingIcon: {
    fontSize: 20,
  },
  settingLabel: {
    flex: 1,
    color: '#CCCCCC',
    fontSize: 15,
    fontWeight: '500',
  },
  settingChevron: {
    color: '#666666',
    fontSize: 12,
  },
  // Dropdown
  dropdownContainer: {
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 12,
    marginTop: 4,
    overflow: 'hidden',
    padding: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  dropdownItemSelected: {
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
  },
  dropdownFlag: {
    fontSize: 20,
  },
  dropdownLabel: {
    flex: 1,
    color: '#CCCCCC',
    fontSize: 15,
  },
  dropdownLabelSelected: {
    color: '#C9A84C',
    fontWeight: '600',
  },
  checkmark: {
    color: '#C9A84C',
    fontSize: 16,
    fontWeight: '700',
  },
  // Time grid
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 12,
    padding: 12,
  },
  timeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  timeChipSelected: {
    borderColor: '#C9A84C',
    backgroundColor: 'rgba(201, 168, 76, 0.15)',
  },
  timeChipText: {
    color: '#888888',
    fontSize: 13,
    fontWeight: '500',
  },
  timeChipTextSelected: {
    color: '#C9A84C',
    fontWeight: '600',
  },
  // About card
  aboutCard: {
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  aboutText: {
    flex: 1,
  },
  aboutTitle: {
    color: '#F0F0F0',
    fontSize: 18,
    fontWeight: '700',
  },
  aboutVersion: {
    color: '#666666',
    fontSize: 13,
    marginTop: 2,
  },
  aboutDescription: {
    color: '#888888',
    fontSize: 14,
    lineHeight: 20,
  },
  aboutMadeWith: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  // Reset
  resetBtn: {
    marginHorizontal: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FF4444',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#FF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 20,
  },
});
