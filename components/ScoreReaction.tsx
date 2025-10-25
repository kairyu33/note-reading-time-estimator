/**
 * Score Reaction Component
 *
 * Displays emoji reactions and messages based on score
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';

interface ScoreReactionProps {
  score: number;
}

export function ScoreReaction({ score }: ScoreReactionProps) {
  const getReaction = (score: number) => {
    if (score >= 90) {
      return {
        emoji: '🎉',
        title: '完璧です！',
        message: 'とても読みやすい文章です。このクオリティを維持してください！',
        color: '#10b981',
      };
    } else if (score >= 80) {
      return {
        emoji: '🌟',
        title: '素晴らしい！',
        message: '読みやすい文章です。少しの改善でさらに良くなります。',
        color: '#3b82f6',
      };
    } else if (score >= 70) {
      return {
        emoji: '👍',
        title: '良い感じ！',
        message: 'まずまずの読みやすさです。改善案を参考にしてみてください。',
        color: '#8b5cf6',
      };
    } else if (score >= 60) {
      return {
        emoji: '💪',
        title: 'もう一息！',
        message: '改善の余地があります。下記の提案を試してみてください。',
        color: '#f59e0b',
      };
    } else {
      return {
        emoji: '📝',
        title: '改善しましょう！',
        message: 'かなり改善の余地があります。一つずつ対応していきましょう。',
        color: '#ef4444',
      };
    }
  };

  const reaction = getReaction(score);

  return (
    <View style={styles.container}>
      <ThemedText style={styles.emoji}>{reaction.emoji}</ThemedText>
      <ThemedText style={[styles.title, { color: reaction.color }]}>
        {reaction.title}
      </ThemedText>
      <ThemedText style={styles.message}>
        {reaction.message}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
