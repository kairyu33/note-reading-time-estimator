/**
 * Themed View component
 *
 * A View component that automatically adapts to light/dark mode
 */

import { View, ViewProps, useColorScheme } from 'react-native';

export function ThemedView(props: ViewProps) {
  const colorScheme = useColorScheme();
  const backgroundColor = colorScheme === 'dark' ? '#1a1a1a' : '#ffffff';

  return <View {...props} style={[{ backgroundColor }, props.style]} />;
}
