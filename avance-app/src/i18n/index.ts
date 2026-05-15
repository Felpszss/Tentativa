import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';

import pt from './pt.json';
import en from './en.json';
import es from './es.json';
import ja from './ja.json';

const i18n = new I18n({
  pt,
  en,
  es,
  ja,
});

// Set the locale once at the beginning of your app.
const systemLocale = Localization.getLocales()[0]?.languageCode ?? 'en';
const supportedLocales = ['pt', 'en', 'es', 'ja'];

i18n.locale = supportedLocales.includes(systemLocale) ? systemLocale : 'en';
i18n.enableFallback = true;
i18n.defaultLocale = 'en';

export function setLocale(locale: string): void {
  const supported = ['pt', 'en', 'es', 'ja'];
  i18n.locale = supported.includes(locale) ? locale : 'en';
}

export function t(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, options);
}

export function getCurrentLocale(): string {
  return i18n.locale;
}

export default i18n;
