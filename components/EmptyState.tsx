/**
 * Empty State Component
 *
 * Displays a delightful empty state with helpful messages
 */

import React from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { ThemedText } from './ThemedText';

const EMPTY_MESSAGES = [
  {
    emoji: '📝',
    title: 'さあ、始めましょう！',
    message: '上のテキストボックスに記事を貼り付けて、読了時間を予測しましょう',
  },
  {
    emoji: '✨',
    title: 'あなたの記事を分析します',
    message: 'サンプルテキストを試すか、自分の記事を貼り付けてください',
  },
  {
    emoji: '🎯',
    title: '完読率アップの第一歩',
    message: '読みやすさを数値化して、記事の質を向上させましょう',
  },
];

export function EmptyState() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Randomly select a message
  const message = EMPTY_MESSAGES[Math.floor(Math.random() * EMPTY_MESSAGES.length)];

  const bgColor = isDark ? '#2d2d2d' : '#f8f9fa';
  const borderColor = isDark ? '#404040' : '#e9ecef';

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderColor }]}>
      <ThemedText style={styles.emoji}>{message.emoji}</ThemedText>
      <ThemedText style={styles.title}>{message.title}</ThemedText>
      <ThemedText style={styles.message}>{message.message}</ThemedText>

      {/* Fun stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <ThemedText style={styles.statNumber}>3-5分</ThemedText>
          <ThemedText style={styles.statLabel}>理想的な読了時間</ThemedText>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <ThemedText style={styles.statNumber}>2倍</ThemedText>
          <ThemedText style={styles.statLabel}>完読率の向上</ThemedText>
        </View>
      </View>

      {/* Tips */}
      <View style={styles.tips}>
        <ThemedText style={styles.tipsTitle}>クイックヒント</ThemedText>
        <ThemedText style={styles.tip}>💡 1文は40文字以内に</ThemedText>
        <ThemedText style={styles.tip}>💡 3-5文で1段落を構成</ThemedText>
        <ThemedText style={styles.tip}>💡 漢字は20-30%が理想</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    marginBottom: 20,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 24,
    marginBottom: 24,
  },
  stats: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.2)',
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007aff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  tips: {
    width: '100%',
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  tip: {
    fontSize: 13,
    opacity: 0.7,
    marginBottom: 8,
    textAlign: 'center',
  },
});
