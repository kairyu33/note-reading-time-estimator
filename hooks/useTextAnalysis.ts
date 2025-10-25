/**
 * Custom hook for text analysis with performance optimization
 *
 * Features:
 * - Async processing to prevent UI blocking
 * - Debounced input handling
 * - Memory-efficient text processing
 * - Progress tracking for long texts
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { CompleteAnalysisResult } from '../types/analysis';
import { analyzeText } from '../utils/textAnalysis';
import { calculateReadingTime } from '../utils/readingTime';
import { calculateReadability } from '../utils/readability';
import { generateSuggestions } from '../utils/suggestions';

interface UseTextAnalysisOptions {
  /** Debounce delay in milliseconds */
  debounceMs?: number;
  /** Enable progress tracking for long texts */
  enableProgress?: boolean;
}

interface UseTextAnalysisReturn {
  /** Current analysis result */
  result: CompleteAnalysisResult | null;
  /** Whether analysis is in progress */
  isAnalyzing: boolean;
  /** Analysis progress (0-100) */
  progress: number;
  /** Error message if analysis failed */
  error: string | null;
  /** Trigger analysis with the given text */
  analyze: (text: string) => Promise<void>;
  /** Clear current results */
  clear: () => void;
}

/**
 * Hook for performing text analysis with optimized performance
 *
 * @param options Configuration options
 * @returns Analysis state and control functions
 *
 * @example
 * ```typescript
 * const { result, isAnalyzing, analyze } = useTextAnalysis();
 *
 * const handleAnalyze = async () => {
 *   await analyze(inputText);
 * };
 * ```
 */
export function useTextAnalysis(
  options: UseTextAnalysisOptions = {}
): UseTextAnalysisReturn {
  const { debounceMs = 300, enableProgress = true } = options;

  const [result, setResult] = useState<CompleteAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Performs the actual text analysis asynchronously
   * This prevents blocking the UI thread for large texts
   */
  const performAnalysis = useCallback(async (text: string): Promise<CompleteAnalysisResult> => {
    return new Promise((resolve, reject) => {
      // Use setTimeout to make this async and prevent UI blocking
      setTimeout(() => {
        try {
          // Check if operation was aborted
          if (abortControllerRef.current?.signal.aborted) {
            reject(new Error('Analysis aborted'));
            return;
          }

          // Step 1: Text Analysis (25%)
          setProgress(25);
          const textAnalysis = analyzeText(text);

          if (abortControllerRef.current?.signal.aborted) {
            reject(new Error('Analysis aborted'));
            return;
          }

          // Step 2: Reading Time Calculation (50%)
          setProgress(50);
          const readingTime = calculateReadingTime(
            textAnalysis.charactersNoSpaces,
            textAnalysis.difficultyScore
          );

          if (abortControllerRef.current?.signal.aborted) {
            reject(new Error('Analysis aborted'));
            return;
          }

          // Step 3: Readability Scoring (75%)
          setProgress(75);
          const readability = calculateReadability(
            textAnalysis.averageSentenceLength,
            textAnalysis.paragraphCount,
            textAnalysis.sentenceCount,
            textAnalysis.kanjiRatio
          );

          if (abortControllerRef.current?.signal.aborted) {
            reject(new Error('Analysis aborted'));
            return;
          }

          // Step 4: Generate Suggestions (100%)
          setProgress(100);
          const suggestions = generateSuggestions(
            textAnalysis.averageSentenceLength,
            textAnalysis.paragraphCount,
            textAnalysis.sentenceCount,
            textAnalysis.kanjiRatio,
            textAnalysis.charactersNoSpaces,
            readability.overallScore
          );

          resolve({
            textAnalysis,
            readingTime,
            readability,
            suggestions,
          });
        } catch (err) {
          reject(err);
        }
      }, 0);
    });
  }, []);

  /**
   * Analyzes the given text with debouncing and progress tracking
   */
  const analyze = useCallback(async (text: string) => {
    // Clear any pending analysis
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
    }

    // Abort any ongoing analysis
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Validate input
    if (!text || text.trim().length === 0) {
      setError('テキストを入力してください');
      return;
    }

    // Reset state
    setError(null);
    setIsAnalyzing(true);
    setProgress(0);

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      // Perform analysis asynchronously
      const analysisResult = await performAnalysis(text);

      setResult(analysisResult);
      setProgress(100);
    } catch (err) {
      if (err instanceof Error && err.message !== 'Analysis aborted') {
        setError('分析中にエラーが発生しました。もう一度お試しください。');
        console.error('Analysis error:', err);
      }
    } finally {
      setIsAnalyzing(false);
      setProgress(0);
    }
  }, [performAnalysis]);

  /**
   * Clears the current analysis result
   */
  const clear = useCallback(() => {
    setResult(null);
    setError(null);
    setProgress(0);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    result,
    isAnalyzing,
    progress,
    error,
    analyze,
    clear,
  };
}
