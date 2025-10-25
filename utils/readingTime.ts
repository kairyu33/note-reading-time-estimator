/**
 * Reading time estimation utilities
 *
 * Calculates estimated reading time based on Japanese text characteristics
 * and adjusts for difficulty level.
 */

import { ReadingTimeResult } from '../types/analysis';
import { READING_SPEED, DIFFICULTY_THRESHOLDS } from '../constants/ReadingConfig';

/**
 * Determines the appropriate reading speed based on difficulty score
 *
 * @param difficultyScore - The difficulty score (0-100)
 * @returns Characters per minute reading speed
 */
function getReadingSpeed(difficultyScore: number): number {
  if (difficultyScore <= DIFFICULTY_THRESHOLDS.EASY) {
    // Easy text: use maximum reading speed
    return READING_SPEED.MAX_CPM;
  } else if (difficultyScore <= DIFFICULTY_THRESHOLDS.MEDIUM) {
    // Medium difficulty: use average reading speed
    return READING_SPEED.AVERAGE_CPM;
  } else {
    // Difficult text: use minimum reading speed
    return READING_SPEED.MIN_CPM;
  }
}

/**
 * Calculates additional time for breaks in long texts
 *
 * For very long articles, readers naturally take small breaks.
 * This function adds break time proportional to text length.
 *
 * @param totalSeconds - Base reading time in seconds
 * @param characterCount - Total character count
 * @returns Additional break time in seconds
 */
function calculateBreakTime(totalSeconds: number, characterCount: number): number {
  // Add 30 seconds break for every 3000 characters (approximately 6 minutes of reading)
  const breakPoints = Math.floor(characterCount / 3000);
  return breakPoints * 30;
}

/**
 * Calculates estimated reading time for Japanese text
 *
 * Takes into account:
 * - Character count (excluding spaces for Japanese)
 * - Text difficulty (affects reading speed)
 * - Natural break time for longer texts
 *
 * @param characterCount - Number of characters (excluding spaces)
 * @param difficultyScore - Difficulty score (0-100)
 * @returns Reading time estimation with minutes and seconds
 *
 * @example
 * ```typescript
 * const result = calculateReadingTime(2000, 50);
 * console.log(`${result.minutes}分${result.seconds}秒`); // "4分0秒"
 * ```
 */
export function calculateReadingTime(
  characterCount: number,
  difficultyScore: number
): ReadingTimeResult {
  if (characterCount === 0) {
    return {
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      wordsPerMinute: READING_SPEED.AVERAGE_CPM,
    };
  }

  const cpm = getReadingSpeed(difficultyScore);

  // Calculate base reading time in seconds
  let totalSeconds = Math.round((characterCount / cpm) * 60);

  // Add break time for long texts
  const breakTime = calculateBreakTime(totalSeconds, characterCount);
  totalSeconds += breakTime;

  // Convert to minutes and seconds
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return {
    minutes,
    seconds,
    totalSeconds,
    wordsPerMinute: cpm,
  };
}

/**
 * Formats reading time as a human-readable string
 *
 * @param readingTime - Reading time result object
 * @returns Formatted string (e.g., "3分30秒" or "1分未満")
 */
export function formatReadingTime(readingTime: ReadingTimeResult): string {
  if (readingTime.totalSeconds < 60) {
    return '1分未満';
  }

  if (readingTime.seconds === 0) {
    return `約${readingTime.minutes}分`;
  }

  return `約${readingTime.minutes}分${readingTime.seconds}秒`;
}

/**
 * Estimates the completion rate based on reading time
 *
 * Shorter articles (3-5 minutes) have higher completion rates on note.com
 *
 * @param totalSeconds - Total reading time in seconds
 * @returns Estimated completion rate (0-100)
 */
export function estimateCompletionRate(totalSeconds: number): number {
  const minutes = totalSeconds / 60;

  if (minutes <= 3) {
    return 85; // Very high completion rate
  } else if (minutes <= 5) {
    return 70; // High completion rate (sweet spot)
  } else if (minutes <= 10) {
    return 50; // Medium completion rate
  } else if (minutes <= 15) {
    return 30; // Lower completion rate
  } else {
    return 15; // Significantly reduced completion rate
  }
}
