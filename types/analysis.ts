/**
 * Type definitions for text analysis and reading time estimation
 */

/**
 * Represents the results of text analysis
 */
export interface TextAnalysisResult {
  /** Total character count (including spaces) */
  totalCharacters: number;
  /** Character count excluding spaces */
  charactersNoSpaces: number;
  /** Number of paragraphs in the text */
  paragraphCount: number;
  /** Number of sentences in the text */
  sentenceCount: number;
  /** Ratio of kanji characters to total characters (0-1) */
  kanjiRatio: number;
  /** Average number of characters per sentence */
  averageSentenceLength: number;
  /** Difficulty score (0-100, higher is more difficult) */
  difficultyScore: number;
}

/**
 * Represents reading time estimation results
 */
export interface ReadingTimeResult {
  /** Estimated reading time in minutes */
  minutes: number;
  /** Estimated reading time in seconds */
  seconds: number;
  /** Total reading time in seconds */
  totalSeconds: number;
  /** Words per minute used for calculation */
  wordsPerMinute: number;
}

/**
 * Represents readability scoring results
 */
export interface ReadabilityResult {
  /** Overall readability score (0-100, higher is better) */
  overallScore: number;
  /** Sentence length score (0-100) */
  sentenceLengthScore: number;
  /** Paragraph structure score (0-100) */
  paragraphStructureScore: number;
  /** Kanji balance score (0-100) */
  kanjiBalanceScore: number;
  /** Readability rating text */
  rating: 'Excellent' | 'Good' | 'Fair' | 'Needs Improvement' | 'Poor';
}

/**
 * Represents a single suggestion for improvement
 */
export interface Suggestion {
  /** Unique identifier for the suggestion */
  id: string;
  /** Type of suggestion */
  type: 'sentence' | 'paragraph' | 'kanji' | 'general';
  /** Severity level */
  severity: 'low' | 'medium' | 'high';
  /** Suggestion message */
  message: string;
  /** Detailed explanation */
  detail?: string;
}

/**
 * Complete analysis result combining all metrics
 */
export interface CompleteAnalysisResult {
  /** Text analysis metrics */
  textAnalysis: TextAnalysisResult;
  /** Reading time estimation */
  readingTime: ReadingTimeResult;
  /** Readability scoring */
  readability: ReadabilityResult;
  /** List of improvement suggestions */
  suggestions: Suggestion[];
}
