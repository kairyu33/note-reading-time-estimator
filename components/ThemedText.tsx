/**
 * Themed Text component
 *
 * A Text component that automatically adapts to light/dark mode
 */

import { Text, TextProps, useColorScheme } from 'react-native';

export function ThemedText(props: TextProps) {
  const colorScheme = useColorScheme();
  const color = colorScheme === 'dark' ? '#ffffff' : '#000000';

  return <Text {...props} style={[{ color }, props.style]} />;
}
