/**
 * Progress Indicator Component
 *
 * Displays analysis progress with smooth animations
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, useColorScheme } from 'react-native';
import { ThemedText } from './ThemedText';

interface ProgressIndicatorProps {
  /** Progress percentage (0-100) */
  progress: number;
  /** Optional message to display */
  message?: string;
}

/**
 * Animated progress indicator for analysis operations
 *
 * @param props Component props
 * @returns Progress indicator component
 *
 * @example
 * ```tsx
 * <ProgressIndicator progress={50} message="分析中..." />
 * ```
 */
export function ProgressIndicator({ progress, message }: ProgressIndicatorProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const animatedProgress = useRef(new Animated.Value(0)).current;
  const animatedOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in on mount
    Animated.timing(animatedOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [animatedOpacity]);

  useEffect(() => {
    // Animate progress changes
    Animated.spring(animatedProgress, {
      toValue: progress,
      useNativeDriver: false,
      tension: 40,
      friction: 7,
    }).start();
  }, [progress, animatedProgress]);

  const progressWidth = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.container, { opacity: animatedOpacity }]}>
      {message && (
        <ThemedText style={styles.message}>{message}</ThemedText>
      )}

      {/* Progress Bar Background */}
      <View
        style={[
          styles.progressBarContainer,
          { backgroundColor: isDark ? '#404040' : '#e9ecef' },
        ]}
      >
        {/* Animated Progress Bar */}
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressWidth,
              backgroundColor: '#007aff',
            },
          ]}
        />
      </View>

      {/* Progress Percentage */}
      <ThemedText style={styles.percentage}>
        {Math.round(progress)}%
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 16,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  percentage: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
  },
});
