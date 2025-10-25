/**
 * Loading Animation Component
 *
 * Displays fun loading messages and animations during analysis
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, useColorScheme } from 'react-native';
import { ThemedText } from './ThemedText';

const LOADING_MESSAGES = [
  '文字を数えています... 📊',
  '読みやすさを分析中... 🔍',
  '漢字のバランスをチェック中... ⚖️',
  '段落構成を評価中... 📝',
  '読了時間を計算中... ⏱️',
  'もう少しでです... ✨',
];

const TIPS = [
  '💡 短い文章の方が読みやすいです',
  '💡 3-5分で読める記事が最も人気です',
  '💡 適切な段落分けが重要です',
  '💡 漢字は全体の20-30%が理想的',
];

export function LoadingAnimation() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [currentTip] = useState(Math.floor(Math.random() * TIPS.length));
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Spinning animation
  const spinValue = useRef(new Animated.Value(0)).current;

  // Pulsing animation for dots
  const pulseValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Rotate animation
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Cycle through messages
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 800);

    return () => clearInterval(interval);
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const bgColor = isDark ? '#2d2d2d' : '#f8f9fa';
  const borderColor = isDark ? '#404040' : '#e9ecef';

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderColor }]}>
      {/* Spinning loader */}
      <Animated.View
        style={[
          styles.spinner,
          {
            transform: [{ rotate: spin }],
          },
        ]}
      >
        <View style={styles.spinnerInner} />
      </Animated.View>

      {/* Loading message */}
      <ThemedText style={styles.message}>
        {LOADING_MESSAGES[currentMessage]}
      </ThemedText>

      {/* Animated dots */}
      <View style={styles.dotsContainer}>
        {[0, 1, 2].map((index) => (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                transform: [{ scale: pulseValue }],
                opacity: pulseValue,
              },
            ]}
          />
        ))}
      </View>

      {/* Fun tip */}
      <View style={styles.tipContainer}>
        <ThemedText style={styles.tip}>
          {TIPS[currentTip]}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 32,
    borderWidth: 1,
    marginBottom: 20,
    alignItems: 'center',
  },
  spinner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: '#007aff',
    borderTopColor: 'transparent',
    marginBottom: 20,
  },
  spinnerInner: {
    flex: 1,
  },
  message: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007aff',
    marginHorizontal: 4,
  },
  tipContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 122, 255, 0.2)',
    width: '100%',
  },
  tip: {
    fontSize: 13,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },
});
