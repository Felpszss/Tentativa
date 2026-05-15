export type Category =
  | 'superacao'
  | 'disciplina'
  | 'luto'
  | 'lideranca'
  | 'amizade';

export interface Quote {
  id: number;
  character: string;
  anime: string;
  category: Category;
  quote_pt: string;
  quote_en: string;
  quote_es: string;
  quote_ja: string;
}

export type Language = 'pt' | 'en' | 'es' | 'ja';

export interface UserPreferences {
  selectedCategory: Category;
  selectedLanguage: Language;
  lastQuoteDate: string | null;
  streak: number;
  bookmarks: number[];
  notificationTime: string;
  hasOnboarded: boolean;
}

export interface CategoryInfo {
  key: Category;
  emoji: string;
  labelKey: string;
}
