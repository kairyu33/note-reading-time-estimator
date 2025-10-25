/**
 * Animated Counter Component
 *
 * Provides delightful count-up animation for numbers
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  style?: any;
  Component?: any;
  decimals?: number;
}

export function AnimatedCounter({
  value,
  duration = 1000,
  style,
  Component = Animated.Text,
  decimals = 0,
}: AnimatedCounterProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const displayValue = useRef<any>(null);

  useEffect(() => {
    // Reset and animate to new value
    animatedValue.setValue(0);

    Animated.spring(animatedValue, {
      toValue: value,
      tension: 40,
      friction: 8,
      useNativeDriver: false,
    }).start();

    // Update display value
    const listener = animatedValue.addListener(({ value: animValue }) => {
      if (displayValue.current) {
        const formattedValue = decimals > 0
          ? animValue.toFixed(decimals)
          : Math.round(animValue).toString();
        displayValue.current.setNativeProps({
          text: formattedValue,
        });
      }
    });

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [value, decimals]);

  return (
    <Component
      ref={displayValue}
      style={style}
    >
      0
    </Component>
  );
}
