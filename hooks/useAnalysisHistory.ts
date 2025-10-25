/**
 * Custom hook for managing analysis history with local storage
 *
 * Features:
 * - Persistent storage using AsyncStorage
 * - Automatic history management
 * - Memory-efficient storage
 */

import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CompleteAnalysisResult } from '../types/analysis';

const HISTORY_STORAGE_KEY = '@note_reading_estimator:analysis_history';
const MAX_HISTORY_ITEMS = 20;

export interface AnalysisHistoryItem {
  /** Unique identifier */
  id: string;
  /** Timestamp of analysis */
  timestamp: number;
  /** First 50 characters of analyzed text */
  preview: string;
  /** Analysis result */
  result: CompleteAnalysisResult;
}

interface UseAnalysisHistoryReturn {
  /** Array of history items */
  history: AnalysisHistoryItem[];
  /** Whether history is loading */
  isLoading: boolean;
  /** Add a new analysis to history */
  addToHistory: (text: string, result: CompleteAnalysisResult) => Promise<void>;
  /** Remove an item from history */
  removeFromHistory: (id: string) => Promise<void>;
  /** Clear all history */
  clearHistory: () => Promise<void>;
  /** Get a specific history item */
  getHistoryItem: (id: string) => AnalysisHistoryItem | undefined;
}

/**
 * Hook for managing analysis history with persistent storage
 *
 * @returns History state and management functions
 *
 * @example
 * ```typescript
 * const { history, addToHistory, clearHistory } = useAnalysisHistory();
 *
 * // Add to history
 * await addToHistory(inputText, analysisResult);
 *
 * // Clear history
 * await clearHistory();
 * ```
 */
export function useAnalysisHistory(): UseAnalysisHistoryReturn {
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Loads history from storage
   */
  const loadHistory = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        const parsed: AnalysisHistoryItem[] = JSON.parse(stored);
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Failed to load analysis history:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Saves history to storage
   */
  const saveHistory = useCallback(async (items: AnalysisHistoryItem[]) => {
    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save analysis history:', error);
    }
  }, []);

  /**
   * Adds a new analysis to history
   */
  const addToHistory = useCallback(
    async (text: string, result: CompleteAnalysisResult) => {
      const newItem: AnalysisHistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        preview: text.slice(0, 50).replace(/\n/g, ' '),
        result,
      };

      const updatedHistory = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS);
      setHistory(updatedHistory);
      await saveHistory(updatedHistory);
    },
    [history, saveHistory]
  );

  /**
   * Removes an item from history
   */
  const removeFromHistory = useCallback(
    async (id: string) => {
      const updatedHistory = history.filter((item) => item.id !== id);
      setHistory(updatedHistory);
      await saveHistory(updatedHistory);
    },
    [history, saveHistory]
  );

  /**
   * Clears all history
   */
  const clearHistory = useCallback(async () => {
    setHistory([]);
    await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
  }, []);

  /**
   * Gets a specific history item by ID
   */
  const getHistoryItem = useCallback(
    (id: string) => {
      return history.find((item) => item.id === id);
    },
    [history]
  );

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    history,
    isLoading,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getHistoryItem,
  };
}
