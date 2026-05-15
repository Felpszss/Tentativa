/**
 * Android Widget Task Handler — Avance!
 *
 * Registered via react-native-android-widget's widgetTaskHandler.
 * Called by the Android system when a widget needs to be drawn or
 * when the user taps the widget (to open the app).
 *
 * Wire up in app.json:
 *   "widgetTaskHandler": "./src/widget/WidgetTaskHandler"
 */

import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { AppRegistry } from 'react-native';
import React from 'react';

import { QuoteWidget } from './QuoteWidget';
import { QuoteService } from '../services/QuoteService';
import { StorageService } from '../services/StorageService';

const CATEGORY_COLORS: Record<string, string> = {
  superacao: '#E8A045',
  disciplina: '#5B9BD5',
  luto: '#9B7EC8',
  lideranca: '#C9A84C',
  amizade: '#E87EA1',
};

async function getWidgetQuote() {
  await QuoteService.initialize();
  const prefs = await StorageService.getPreferences();
  const quote = await QuoteService.getTodaysQuote(prefs.selectedCategory);

  if (!quote) {
    return {
      quoteText: 'Keep moving forward.',
      character: 'Avance!',
      anime: '',
      categoryColor: '#C9A84C',
    };
  }

  const langMap: Record<string, keyof typeof quote> = {
    pt: 'quote_pt',
    en: 'quote_en',
    es: 'quote_es',
    ja: 'quote_ja',
  };

  const field = langMap[prefs.selectedLanguage] ?? 'quote_en';
  const quoteText = quote[field] as string;

  return {
    quoteText,
    character: quote.character,
    anime: quote.anime,
    categoryColor: CATEGORY_COLORS[quote.category] ?? '#C9A84C',
  };
}

async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE': {
      const data = await getWidgetQuote().catch(() => ({
        quoteText: 'Keep moving forward.',
        character: 'Avance!',
        anime: '',
        categoryColor: '#C9A84C',
      }));

      props.renderWidget(
        React.createElement(QuoteWidget, {
          quoteText: data.quoteText,
          character: data.character,
          anime: data.anime,
          categoryColor: data.categoryColor,
        })
      );
      break;
    }

    case 'WIDGET_CLICK': {
      // The deeplink is handled by the OS; no additional action needed here.
      break;
    }

    case 'WIDGET_DELETED':
    default:
      break;
  }
}

AppRegistry.registerHeadlessTask(
  'QuoteWidget',
  () => widgetTaskHandler as unknown as () => Promise<void>
);

export default widgetTaskHandler;
