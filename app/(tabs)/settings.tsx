/**
 * Settings Screen
 *
 * Configuration and information about the app
 */

import React from 'react';
import { View, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import { ThemedText } from '../../components/ThemedText';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const cardBgColor = isDark ? '#2d2d2d' : '#f8f9fa';
  const borderColor = isDark ? '#404040' : '#e9ecef';

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <ThemedText style={styles.title}>設定</ThemedText>

        {/* About Section */}
        <View style={[styles.section, { backgroundColor: cardBgColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle}>このアプリについて</ThemedText>
          <ThemedText style={styles.description}>
            note読了時間予想ツールは、記事の読みやすさを分析し、読了時間を正確に予測します。
          </ThemedText>
          <ThemedText style={styles.description}>
            日本語の特性を考慮した独自のアルゴリズムにより、より正確な分析を提供します。
          </ThemedText>
        </View>

        {/* Analysis Details */}
        <View style={[styles.section, { backgroundColor: cardBgColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle}>分析項目</ThemedText>

          <InfoItem
            label="読了時間"
            description="文字数と難易度から、読者の平均読書速度（400-600文字/分）を基に計算"
          />
          <InfoItem
            label="読みやすさスコア"
            description="文の長さ、段落構成、漢字バランスを総合的に評価（0-100）"
          />
          <InfoItem
            label="難易度分析"
            description="漢字比率、専門用語、文の複雑さから難易度を判定"
          />
          <InfoItem
            label="改善案"
            description="読みやすさを向上させるための具体的なアドバイスを提供"
          />
        </View>

        {/* Ideal Metrics */}
        <View style={[styles.section, { backgroundColor: cardBgColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle}>理想的な記事の特徴</ThemedText>

          <MetricItem label="文字数" value="1,000〜3,000文字" />
          <MetricItem label="読了時間" value="3〜5分" />
          <MetricItem label="文の長さ" value="20〜40文字" />
          <MetricItem label="段落構成" value="3〜5文/段落" />
          <MetricItem label="漢字比率" value="20〜30%" />
        </View>

        {/* Tips */}
        <View style={[styles.section, { backgroundColor: cardBgColor, borderColor }]}>
          <ThemedText style={styles.sectionTitle}>完読率を高めるコツ</ThemedText>

          <TipItem
            number="1"
            tip="3〜5分で読める文字数を目指す"
            detail="長すぎる記事は途中離脱が増えます"
          />
          <TipItem
            number="2"
            tip="一文を40文字以内に抑える"
            detail="短い文は理解しやすく、読むリズムが生まれます"
          />
          <TipItem
            number="3"
            tip="適切に段落を分ける"
            detail="視覚的な区切りが読みやすさを向上させます"
          />
          <TipItem
            number="4"
            tip="漢字とひらがなのバランスを意識する"
            detail="漢字が多すぎると難しく、少なすぎると幼稚に見えます"
          />
        </View>

        {/* Version */}
        <ThemedText style={styles.version}>
          Version 1.0.0
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

interface InfoItemProps {
  label: string;
  description: string;
}

function InfoItem({ label, description }: InfoItemProps) {
  return (
    <View style={styles.infoItem}>
      <ThemedText style={styles.infoLabel}>{label}</ThemedText>
      <ThemedText style={styles.infoDescription}>{description}</ThemedText>
    </View>
  );
}

interface MetricItemProps {
  label: string;
  value: string;
}

function MetricItem({ label, value }: MetricItemProps) {
  return (
    <View style={styles.metricItem}>
      <ThemedText style={styles.metricLabel}>{label}</ThemedText>
      <ThemedText style={styles.metricValue}>{value}</ThemedText>
    </View>
  );
}

interface TipItemProps {
  number: string;
  tip: string;
  detail: string;
}

function TipItem({ number, tip, detail }: TipItemProps) {
  return (
    <View style={styles.tipItem}>
      <View style={styles.tipHeader}>
        <View style={styles.tipNumber}>
          <ThemedText style={styles.tipNumberText}>{number}</ThemedText>
        </View>
        <ThemedText style={styles.tipText}>{tip}</ThemedText>
      </View>
      <ThemedText style={styles.tipDetail}>{detail}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  section: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.8,
    marginBottom: 12,
  },
  infoItem: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 13,
    opacity: 0.7,
    lineHeight: 20,
  },
  metricItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  metricLabel: {
    fontSize: 14,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007aff',
  },
  tipItem: {
    marginBottom: 16,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007aff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tipNumberText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tipText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  tipDetail: {
    fontSize: 13,
    opacity: 0.7,
    marginLeft: 36,
    lineHeight: 20,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.5,
    marginTop: 20,
  },
});
