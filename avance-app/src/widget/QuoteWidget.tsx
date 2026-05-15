/**
 * Android Home/Lock Screen Widget — Avance!
 *
 * Uses react-native-android-widget to render a daily quote
 * with the Kanji 進 brand mark.
 *
 * Registration: see WidgetTaskHandler.ts + app.json plugin config.
 */

import React from 'react';
import {
  FlexWidget,
  TextWidget,
  ImageWidget,
} from 'react-native-android-widget';

export interface QuoteWidgetProps {
  quoteText: string;
  character: string;
  anime: string;
  categoryColor?: string;
}

export function QuoteWidget({
  quoteText,
  character,
  anime,
  categoryColor = '#C9A84C',
}: QuoteWidgetProps) {
  const truncatedQuote =
    quoteText.length > 100
      ? quoteText.substring(0, 97) + '…'
      : quoteText;

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        backgroundColor: '#0D0D0D',
        borderRadius: 16,
        padding: 16,
        justifyContent: 'space-between',
      }}
    >
      {/* Top row: kanji + app name */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <TextWidget
          text="進"
          style={{
            fontSize: 24,
            color: categoryColor,
            fontStyle: 'normal',
          }}
        />
        <TextWidget
          text="Avance!"
          style={{
            fontSize: 13,
            color: '#888888',
            fontStyle: 'normal',
          }}
        />
      </FlexWidget>

      {/* Quote text */}
      <TextWidget
        text={`"${truncatedQuote}"`}
        style={{
          fontSize: 14,
          color: '#F0F0F0',
          fontStyle: 'italic',
          flexShrink: 1,
        }}
        maxLines={4}
      />

      {/* Author row */}
      <FlexWidget
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          borderTopWidth: 1,
          borderTopColor: '#2A2A2A',
          paddingTop: 10,
        }}
      >
        <FlexWidget
          style={{
            width: 3,
            height: 28,
            backgroundColor: categoryColor,
            borderRadius: 2,
          }}
        />
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget
            text={character}
            style={{
              fontSize: 13,
              color: '#CCCCCC',
              fontStyle: 'normal',
            }}
          />
          <TextWidget
            text={anime}
            style={{
              fontSize: 11,
              color: '#666666',
              fontStyle: 'normal',
            }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
