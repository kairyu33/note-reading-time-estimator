/**
 * Suggestion List Component
 *
 * Displays a list of improvement suggestions with severity indicators
 */

import React from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { ThemedText } from './ThemedText';
import { Suggestion } from '../types/analysis';
import { getSeverityColor } from '../utils/suggestions';

interface SuggestionListProps {
  suggestions: Suggestion[];
}

export function SuggestionList({ suggestions }: SuggestionListProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const cardBgColor = isDark ? '#2d2d2d' : '#f8f9fa';
  const borderColor = isDark ? '#404040' : '#e9ecef';

  if (suggestions.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: cardBgColor, borderColor }]}>
        <ThemedText style={styles.title}>改善案</ThemedText>
        <ThemedText style={styles.noSuggestions}>
          改善案はありません。素晴らしい文章です！
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: cardBgColor, borderColor }]}>
      <ThemedText style={styles.title}>改善案 ({suggestions.length})</ThemedText>
      {suggestions.map((suggestion) => (
        <SuggestionItem
          key={suggestion.id}
          suggestion={suggestion}
          isDark={isDark}
        />
      ))}
    </View>
  );
}

interface SuggestionItemProps {
  suggestion: Suggestion;
  isDark: boolean;
}

function SuggestionItem({ suggestion, isDark }: SuggestionItemProps) {
  const severityColor = getSeverityColor(suggestion.severity);
  const itemBgColor = isDark ? '#383838' : '#ffffff';

  const severityLabels = {
    high: '重要',
    medium: '中',
    low: '参考',
  };

  const typeIcons = {
    sentence: '📝',
    paragraph: '📋',
    kanji: '漢',
    general: 'ℹ️',
  };

  return (
    <View style={[styles.suggestionItem, { backgroundColor: itemBgColor }]}>
      <View style={styles.suggestionHeader}>
        <View style={styles.suggestionHeaderLeft}>
          <ThemedText style={styles.typeIcon}>{typeIcons[suggestion.type]}</ThemedText>
          <ThemedText style={styles.suggestionMessage}>
            {suggestion.message}
          </ThemedText>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
          <ThemedText style={styles.severityText}>
            {severityLabels[suggestion.severity]}
          </ThemedText>
        </View>
      </View>
      {suggestion.detail && (
        <ThemedText style={styles.suggestionDetail}>
          {suggestion.detail}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  noSuggestions: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 14,
    paddingVertical: 20,
  },
  suggestionItem: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  suggestionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 8,
  },
  typeIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  suggestionMessage: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  suggestionDetail: {
    fontSize: 13,
    opacity: 0.8,
    lineHeight: 20,
    marginLeft: 24,
  },
});
