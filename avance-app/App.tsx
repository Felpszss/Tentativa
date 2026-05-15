import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';

import { Category, Language, UserPreferences } from './src/types';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StorageService } from './src/services/StorageService';
import { QuoteService } from './src/services/QuoteService';
import { setLocale } from './src/i18n';

// ─── Background task for daily widget/notification updates ───────────────────
const DAILY_QUOTE_TASK = 'DAILY_QUOTE_BACKGROUND_FETCH';

TaskManager.defineTask(DAILY_QUOTE_TASK, async () => {
  try {
    const prefs = await StorageService.getPreferences();
    await QuoteService.initialize();
    const quote = await QuoteService.getTodaysQuote(prefs.selectedCategory);

    if (quote) {
      const quoteText = prefs.selectedLanguage === 'pt'
        ? quote.quote_pt
        : prefs.selectedLanguage === 'es'
        ? quote.quote_es
        : prefs.selectedLanguage === 'ja'
        ? quote.quote_ja
        : quote.quote_en;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `進 Avance! — ${quote.character}`,
          body: quoteText.length > 120 ? quoteText.substring(0, 120) + '…' : quoteText,
          data: { quoteId: quote.id },
        },
        trigger: null,
      });
    }

    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

// ─── Notification handler ─────────────────────────────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// ─── Navigation types ─────────────────────────────────────────────────────────
type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

type MainTabParamList = {
  Home: undefined;
  Settings: undefined;
};

const RootStack = createStackNavigator<RootStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

// ─── Dark navigation theme ────────────────────────────────────────────────────
const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0D0D0D',
    card: '#0D0D0D',
    text: '#F0F0F0',
    border: '#2A2A2A',
    primary: '#C9A84C',
    notification: '#C9A84C',
  },
};

// ─── Main tab navigator ───────────────────────────────────────────────────────
function MainTabNavigator({
  prefs,
  onLanguageChange,
  onCategoryChange,
  onNotificationTimeChange,
  onReset,
}: {
  prefs: UserPreferences;
  onLanguageChange: (lang: Language) => void;
  onCategoryChange: (cat: Category) => void;
  onNotificationTimeChange: (time: string) => void;
  onReset: () => void;
}) {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#C9A84C',
        tabBarInactiveTintColor: '#555555',
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color }) => {
          if (route.name === 'Home') {
            return (
              <Text style={{ fontSize: 20, color }}>
                {focused ? '📖' : '📄'}
              </Text>
            );
          } else if (route.name === 'Settings') {
            return (
              <Text style={{ fontSize: 20, color }}>
                {focused ? '⚙️' : '🔧'}
              </Text>
            );
          }
          return null;
        },
      })}
    >
      <MainTab.Screen name="Home">
        {() => (
          <HomeScreen
            language={prefs.selectedLanguage}
            category={prefs.selectedCategory}
            onCategoryChange={onCategoryChange}
          />
        )}
      </MainTab.Screen>
      <MainTab.Screen name="Settings">
        {() => (
          <SettingsScreen
            language={prefs.selectedLanguage}
            category={prefs.selectedCategory}
            notificationTime={prefs.notificationTime}
            onLanguageChange={onLanguageChange}
            onCategoryChange={onCategoryChange}
            onNotificationTimeChange={onNotificationTimeChange}
            onReset={onReset}
          />
        )}
      </MainTab.Screen>
    </MainTab.Navigator>
  );
}

// ─── Root App component ───────────────────────────────────────────────────────
export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      // Initialize SQLite
      await QuoteService.initialize();

      // Load stored preferences
      const stored = await StorageService.getPreferences();
      setLocale(stored.selectedLanguage);
      setPrefs(stored);

      // Request notification permissions
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        await scheduleDailyNotification(stored);
      }

      // Register background fetch (Android)
      if (Platform.OS === 'android') {
        const status2 = await BackgroundFetch.getStatusAsync();
        if (
          status2 === BackgroundFetch.BackgroundFetchStatus.Available
        ) {
          await BackgroundFetch.registerTaskAsync(DAILY_QUOTE_TASK, {
            minimumInterval: 60 * 60 * 24, // 24 hours
            stopOnTerminate: false,
            startOnBoot: true,
          }).catch(() => {
            // Task might already be registered
          });
        }
      }
    } catch (error) {
      console.error('[App] bootstrap error:', error);
      // Fall back to defaults
      setPrefs({
        selectedCategory: 'superacao',
        selectedLanguage: 'pt',
        lastQuoteDate: null,
        streak: 0,
        bookmarks: [],
        notificationTime: '08:00',
        hasOnboarded: false,
      });
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const scheduleDailyNotification = async (
    currentPrefs: UserPreferences
  ): Promise<void> => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const [hour, minute] = currentPrefs.notificationTime.split(':').map(Number);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '進 Avance! — Quote do Dia',
          body: 'Sua quote diária de anime está pronta! Abra para se inspirar.',
          data: {},
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });
    } catch (err) {
      console.error('[App] scheduleDailyNotification error:', err);
    }
  };

  const handleOnboardingComplete = useCallback(
    async (category: Category) => {
      const updated = await StorageService.getPreferences();
      setPrefs({ ...updated, selectedCategory: category, hasOnboarded: true });
    },
    []
  );

  const handleLanguageChange = useCallback(async (lang: Language) => {
    await StorageService.setSelectedLanguage(lang);
    setLocale(lang);
    setPrefs((prev) => (prev ? { ...prev, selectedLanguage: lang } : prev));
  }, []);

  const handleCategoryChange = useCallback(async (cat: Category) => {
    await StorageService.setSelectedCategory(cat);
    setPrefs((prev) => (prev ? { ...prev, selectedCategory: cat } : prev));
  }, []);

  const handleNotificationTimeChange = useCallback(
    async (time: string) => {
      await StorageService.setNotificationTime(time);
      setPrefs((prev) => (prev ? { ...prev, notificationTime: time } : prev));
      if (prefs) {
        await scheduleDailyNotification({ ...prefs, notificationTime: time });
      }
    },
    [prefs]
  );

  const handleReset = useCallback(async () => {
    await StorageService.resetPreferences();
    setPrefs({
      selectedCategory: 'superacao',
      selectedLanguage: 'pt',
      lastQuoteDate: null,
      streak: 0,
      bookmarks: [],
      notificationTime: '08:00',
      hasOnboarded: false,
    });
  }, []);

  if (isBootstrapping || !prefs) {
    return (
      <View style={styles.bootstrapScreen}>
        <Text style={styles.bootstrapKanji}>進</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer theme={DarkTheme}>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {!prefs.hasOnboarded ? (
            <RootStack.Screen name="Onboarding">
              {() => (
                <OnboardingScreen onComplete={handleOnboardingComplete} />
              )}
            </RootStack.Screen>
          ) : (
            <RootStack.Screen name="Main">
              {() => (
                <MainTabNavigator
                  prefs={prefs}
                  onLanguageChange={handleLanguageChange}
                  onCategoryChange={handleCategoryChange}
                  onNotificationTimeChange={handleNotificationTimeChange}
                  onReset={handleReset}
                />
              )}
            </RootStack.Screen>
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  bootstrapScreen: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootstrapKanji: {
    fontSize: 80,
    color: '#C9A84C',
    fontWeight: '300',
  },
  tabBar: {
    backgroundColor: '#0D0D0D',
    borderTopColor: '#1E1E1E',
    borderTopWidth: 1,
    height: Platform.OS === 'android' ? 60 : 80,
    paddingBottom: Platform.OS === 'android' ? 8 : 20,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
