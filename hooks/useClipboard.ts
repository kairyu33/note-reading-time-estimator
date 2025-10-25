/**
 * Custom hook for clipboard operations with haptic feedback
 *
 * Features:
 * - Copy to clipboard
 * - Paste from clipboard
 * - Haptic feedback on actions
 * - Toast notifications
 */

import { useCallback, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

interface UseClipboardReturn {
  /** Copy text to clipboard */
  copy: (text: string) => Promise<boolean>;
  /** Paste text from clipboard */
  paste: () => Promise<string | null>;
  /** Whether clipboard operation is in progress */
  isLoading: boolean;
}

/**
 * Hook for clipboard operations with user feedback
 *
 * @returns Clipboard functions and state
 *
 * @example
 * ```typescript
 * const { copy, paste } = useClipboard();
 *
 * // Copy to clipboard
 * await copy('Text to copy');
 *
 * // Paste from clipboard
 * const text = await paste();
 * ```
 */
export function useClipboard(): UseClipboardReturn {
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Triggers haptic feedback if available
   */
  const triggerHaptic = useCallback(async (type: 'success' | 'error' = 'success') => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      try {
        if (type === 'success') {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
      } catch (error) {
        // Haptics might not be available on all devices
        console.debug('Haptic feedback not available:', error);
      }
    }
  }, []);

  /**
   * Copies text to clipboard with haptic feedback
   *
   * @param text Text to copy
   * @returns Success status
   */
  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!text) {
        return false;
      }

      setIsLoading(true);
      try {
        await Clipboard.setStringAsync(text);
        await triggerHaptic('success');
        return true;
      } catch (error) {
        console.error('Failed to copy to clipboard:', error);
        await triggerHaptic('error');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [triggerHaptic]
  );

  /**
   * Pastes text from clipboard
   *
   * @returns Clipboard text or null if failed
   */
  const paste = useCallback(async (): Promise<string | null> => {
    setIsLoading(true);
    try {
      const text = await Clipboard.getStringAsync();
      if (text) {
        await triggerHaptic('success');
        return text;
      }
      return null;
    } catch (error) {
      console.error('Failed to paste from clipboard:', error);
      await triggerHaptic('error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [triggerHaptic]);

  return {
    copy,
    paste,
    isLoading,
  };
}
