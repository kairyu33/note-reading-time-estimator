/**
 * Configuration constants for reading time estimation and text analysis
 *
 * Based on Japanese reading speed research and note.com user behavior data
 */

/**
 * Reading speed configuration for Japanese text
 */
export const READING_SPEED = {
  /** Minimum reading speed (characters per minute) - for difficult text */
  MIN_CPM: 400,
  /** Average reading speed (characters per minute) - for normal text */
  AVERAGE_CPM: 500,
  /** Maximum reading speed (characters per minute) - for easy text */
  MAX_CPM: 600,
} as const;

/**
 * Ideal text composition ratios for readability
 */
export const IDEAL_RATIOS = {
  /** Ideal kanji ratio in text (20-30% is optimal for readability) */
  KANJI_RATIO_MIN: 0.20,
  KANJI_RATIO_MAX: 0.30,
  /** Ideal sentence length in characters */
  SENTENCE_LENGTH_MIN: 20,
  SENTENCE_LENGTH_MAX: 40,
  /** Ideal sentences per paragraph */
  SENTENCES_PER_PARAGRAPH_MIN: 3,
  SENTENCES_PER_PARAGRAPH_MAX: 5,
} as const;

/**
 * Scoring weights for readability calculation
 */
export const SCORING_WEIGHTS = {
  /** Weight for sentence length score */
  SENTENCE_LENGTH: 0.35,
  /** Weight for paragraph structure score */
  PARAGRAPH_STRUCTURE: 0.25,
  /** Weight for kanji balance score */
  KANJI_BALANCE: 0.40,
} as const;

/**
 * Difficulty score thresholds
 */
export const DIFFICULTY_THRESHOLDS = {
  /** Easy text (0-33) */
  EASY: 33,
  /** Medium difficulty text (34-66) */
  MEDIUM: 66,
  /** Difficult text (67-100) */
  DIFFICULT: 100,
} as const;

/**
 * Readability rating thresholds
 */
export const READABILITY_THRESHOLDS = {
  /** Excellent readability (80-100) */
  EXCELLENT: 80,
  /** Good readability (60-79) */
  GOOD: 60,
  /** Fair readability (40-59) */
  FAIR: 40,
  /** Needs improvement (20-39) */
  NEEDS_IMPROVEMENT: 20,
  /** Poor readability (0-19) */
  POOR: 0,
} as const;

/**
 * Character ranges for Japanese text analysis
 */
export const CHAR_RANGES = {
  /** Hiragana Unicode range */
  HIRAGANA: /[\u3040-\u309F]/g,
  /** Katakana Unicode range */
  KATAKANA: /[\u30A0-\u30FF]/g,
  /** Kanji Unicode range (CJK Unified Ideographs) */
  KANJI: /[\u4E00-\u9FAF]/g,
  /** Full-width alphanumeric */
  FULL_WIDTH_ALPHA: /[\uFF01-\uFF5E]/g,
  /** Japanese punctuation */
  JAPANESE_PUNCTUATION: /[、。！？「」『』（）・]/g,
} as const;
