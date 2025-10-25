/**
 * Result Card Component (Optimized with Delightful Animations)
 *
 * Displays analysis results with smooth animations and micro-interactions
 *
 * Performance optimizations:
 * - React.memo to prevent unnecessary re-renders
 * - Memoized sub-components
 * - Efficient color calculations
 * - Native driver animations where possible
 */

import React, { useMemo, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, useColorScheme, Animated, Text } from 'react-native';
import { ThemedText } from './ThemedText';
import { ScoreReaction } from './ScoreReaction';
import { CompleteAnalysisResult } from '../types/analysis';
import { formatReadingTime } from '../utils/readingTime';
import { getRatingText } from '../utils/readability';

interface ResultCardProps {
  result: CompleteAnalysisResult;
}

/**
 * Displays comprehensive analysis results with delightful animations
 * Memoized to prevent unnecessary re-renders
 */
export const ResultCard = React.memo(function ResultCard({ result }: ResultCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const colors = useMemo(() => ({
    cardBg: isDark ? '#2d2d2d' : '#f8f9fa',
    border: isDark ? '#404040' : '#e9ecef',
    accent: '#007aff',
    progressBg: isDark ? '#404040' : '#e9ecef',
    text: isDark ? '#ffffff' : '#000000',
  }), [isDark]);

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Score Reaction */}
      <ScoreReaction score={result.readability.overallScore} />

      {/* Reading Time Section */}
      <View style={styles.section}>
        <ThemedText style={styles.sectionTitle}>読了時間</ThemedText>
        <View style={styles.readingTimeContainer}>
          <ThemedText style={[styles.readingTime, { color: colors.accent }]}>
            {formatReadingTime(result.readingTime)}
          </ThemedText>
          <ThemedText style={styles.readingSpeed}>
            （読書速度: {result.readingTime.wordsPerMinute}文字/分）
          </ThemedText>
        </View>
      </View>

      {/* Readability Score Section */}
      <View style={styles.section}>
        <ThemedText style={styles.sectionTitle}>読みやすさスコア</ThemedText>
        <View style={styles.scoreContainer}>
          <AnimatedScore score={result.readability.overallScore} color={colors.accent} textColor={colors.text} />
          <ThemedText style={styles.scoreLabel}>/ 100</ThemedText>
        </View>
        <ThemedText style={styles.rating}>
          {getRatingText(result.readability.rating)}
        </ThemedText>

        {/* Animated Progress Bar */}
        <AnimatedProgressBar
          score={result.readability.overallScore}
          backgroundColor={colors.progressBg}
          fillColor={colors.accent}
        />
      </View>

      {/* Statistics Section */}
      <View style={styles.section}>
        <ThemedText style={styles.sectionTitle}>統計情報</ThemedText>
        <View style={styles.statsGrid}>
          <StatItem
            label="文字数"
            value={result.textAnalysis.charactersNoSpaces.toLocaleString()}
          />
          <StatItem
            label="段落数"
            value={result.textAnalysis.paragraphCount.toString()}
          />
          <StatItem
            label="文数"
            value={result.textAnalysis.sentenceCount.toString()}
          />
          <StatItem
            label="漢字比率"
            value={`${Math.round(result.textAnalysis.kanjiRatio * 100)}%`}
          />
          <StatItem
            label="平均文長"
            value={`${result.textAnalysis.averageSentenceLength}文字`}
          />
          <StatItem
            label="難易度"
            value={result.textAnalysis.difficultyScore.toString()}
          />
        </View>
      </View>

      {/* Detailed Scores */}
      <View style={styles.section}>
        <ThemedText style={styles.sectionTitle}>詳細スコア</ThemedText>
        <DetailedScore
          label="文の長さ"
          score={result.readability.sentenceLengthScore}
          progressBgColor={colors.progressBg}
        />
        <DetailedScore
          label="段落構成"
          score={result.readability.paragraphStructureScore}
          progressBgColor={colors.progressBg}
        />
        <DetailedScore
          label="漢字バランス"
          score={result.readability.kanjiBalanceScore}
          progressBgColor={colors.progressBg}
        />
      </View>
    </Animated.View>
  );
});

/**
 * Animated score number with count-up effect
 * Fixed to use useState instead of refs for TypeScript compatibility
 */
const AnimatedScore = React.memo(function AnimatedScore({
  score,
  color,
  textColor
}: {
  score: number;
  color: string;
  textColor: string;
}) {
  const [displayScore, setDisplayScore] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: score,
      tension: 40,
      friction: 8,
      useNativeDriver: false,
    }).start();

    const listener = animatedValue.addListener(({ value }) => {
      setDisplayScore(Math.round(value));
    });

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [score, animatedValue]);

  return (
    <Text style={[styles.scoreNumber, { color }]}>
      {displayScore}
    </Text>
  );
});

/**
 * Animated progress bar with smooth fill animation
 */
const AnimatedProgressBar = React.memo(function AnimatedProgressBar({
  score,
  backgroundColor,
  fillColor,
}: {
  score: number;
  backgroundColor: string;
  fillColor: string;
}) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: score,
      tension: 50,
      friction: 8,
      useNativeDriver: false,
    }).start();
  }, [score, widthAnim]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.progressBarContainer, { backgroundColor }]}>
      <Animated.View
        style={[
          styles.progressBar,
          {
            width: animatedWidth,
            backgroundColor: fillColor,
          },
        ]}
      />
    </View>
  );
});

interface StatItemProps {
  label: string;
  value: string;
}

/**
 * Memoized stat item component
 */
const StatItem = React.memo(function StatItem({ label, value }: StatItemProps) {
  return (
    <View style={styles.statItem}>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
    </View>
  );
});

interface DetailedScoreProps {
  label: string;
  score: number;
  progressBgColor: string;
}

/**
 * Memoized detailed score component with color-coded animated bar
 */
const DetailedScore = React.memo(function DetailedScore({ label, score, progressBgColor }: DetailedScoreProps) {
  const barColor = useMemo(() => {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 60) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  }, [score]);

  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: score,
      tension: 50,
      friction: 8,
      delay: 200, // Stagger the animation
      useNativeDriver: false,
    }).start();
  }, [score, widthAnim]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.detailedScoreItem}>
      <View style={styles.detailedScoreHeader}>
        <ThemedText style={styles.detailedScoreLabel}>{label}</ThemedText>
        <ThemedText style={styles.detailedScoreValue}>{score}</ThemedText>
      </View>
      <View style={[styles.detailedScoreBarContainer, { backgroundColor: progressBgColor }]}>
        <Animated.View
          style={[
            styles.detailedScoreBar,
            { width: animatedWidth, backgroundColor: barColor },
          ]}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  readingTimeContainer: {
    alignItems: 'center',
  },
  readingTime: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  readingSpeed: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 24,
    opacity: 0.6,
    marginLeft: 4,
  },
  rating: {
    textAlign: 'center',
    fontSize: 18,
    marginTop: 8,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  statItem: {
    width: '33.333%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  detailedScoreItem: {
    marginBottom: 16,
  },
  detailedScoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailedScoreLabel: {
    fontSize: 14,
  },
  detailedScoreValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailedScoreBarContainer: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  detailedScoreBar: {
    height: '100%',
    borderRadius: 3,
  },
});
