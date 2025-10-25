/**
 * Tab Layout
 *
 * Defines the tab navigation structure
 */

import { Tabs } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007aff',
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#999999' : '#6c757d',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#ffffff',
          borderTopColor: colorScheme === 'dark' ? '#404040' : '#e9ecef',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '分析',
          tabBarIcon: () => null,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '設定',
          tabBarIcon: () => null,
        }}
      />
    </Tabs>
  );
}
