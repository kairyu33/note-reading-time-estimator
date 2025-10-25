/**
 * Text analysis utilities for Japanese text
 *
 * Analyzes Japanese text to extract metrics such as character count,
 * kanji ratio, sentence structure, and difficulty scoring.
 */

import { TextAnalysisResult } from '../types/analysis';
import { CHAR_RANGES, DIFFICULTY_THRESHOLDS } from '../constants/ReadingConfig';

/**
 * Counts the number of kanji characters in the text
 *
 * @param text - The text to analyze
 * @returns Number of kanji characters
 */
function countKanji(text: string): number {
  const kanjiMatches = text.match(CHAR_RANGES.KANJI);
  return kanjiMatches ? kanjiMatches.length : 0;
}

/**
 * Counts the number of sentences in the text
 *
 * Japanese sentences are typically ended with 。！？
 *
 * @param text - The text to analyze
 * @returns Number of sentences
 */
function countSentences(text: string): number {
  const sentenceEndings = text.match(/[。！？]/g);
  return sentenceEndings ? sentenceEndings.length : 1;
}

/**
 * Counts the number of paragraphs in the text
 *
 * Paragraphs are separated by double line breaks
 *
 * @param text - The text to analyze
 * @returns Number of paragraphs
 */
function countParagraphs(text: string): number {
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  return paragraphs.length || 1;
}

/**
 * Calculates the difficulty score of the text (0-100)
 *
 * Factors considered:
 * - Kanji ratio (higher ratio = more difficult)
 * - Average sentence length (longer sentences = more difficult)
 * - Character density
 *
 * @param kanjiRatio - Ratio of kanji to total characters (0-1)
 * @param avgSentenceLength - Average characters per sentence
 * @returns Difficulty score (0-100)
 */
function calculateDifficultyScore(
  kanjiRatio: number,
  avgSentenceLength: number
): number {
  // Kanji ratio scoring (0-40 points)
  // Ideal is 20-30%, deviation increases difficulty
  let kanjiScore = 0;
  if (kanjiRatio < 0.15) {
    kanjiScore = 15; // Too few kanji might indicate casual/chatty style
  } else if (kanjiRatio <= 0.30) {
    kanjiScore = 10; // Ideal range
  } else if (kanjiRatio <= 0.40) {
    kanjiScore = 25;
  } else {
    kanjiScore = 40; // Very kanji-heavy
  }

  // Sentence length scoring (0-40 points)
  // Ideal is 20-40 characters, longer is more difficult
  let sentenceLengthScore = 0;
  if (avgSentenceLength <= 30) {
    sentenceLengthScore = 5; // Easy to read
  } else if (avgSentenceLength <= 50) {
    sentenceLengthScore = 15; // Moderate
  } else if (avgSentenceLength <= 80) {
    sentenceLengthScore = 30; // Getting complex
  } else {
    sentenceLengthScore = 40; // Very complex
  }

  // Complexity bonus (0-20 points)
  // Combined factor for overall complexity
  const complexityBonus = Math.min(20, (kanjiRatio * 30 + avgSentenceLength / 5));

  const totalScore = kanjiScore + sentenceLengthScore + complexityBonus;
  return Math.min(100, Math.round(totalScore));
}

/**
 * Analyzes Japanese text and returns comprehensive metrics
 *
 * @param text - The text to analyze
 * @returns Text analysis results including character count, structure, and difficulty
 *
 * @example
 * ```typescript
 * const result = analyzeText("これはテストです。");
 * console.log(result.totalCharacters); // 10
 * console.log(result.kanjiRatio); // 0.0
 * ```
 */
export function analyzeText(text: string): TextAnalysisResult {
  if (!text || text.trim().length === 0) {
    return {
      totalCharacters: 0,
      charactersNoSpaces: 0,
      paragraphCount: 0,
      sentenceCount: 0,
      kanjiRatio: 0,
      averageSentenceLength: 0,
      difficultyScore: 0,
    };
  }

  const totalCharacters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const kanjiCount = countKanji(text);
  const sentenceCount = countSentences(text);
  const paragraphCount = countParagraphs(text);

  const kanjiRatio = charactersNoSpaces > 0 ? kanjiCount / charactersNoSpaces : 0;
  const averageSentenceLength = sentenceCount > 0
    ? Math.round(charactersNoSpaces / sentenceCount)
    : 0;

  const difficultyScore = calculateDifficultyScore(kanjiRatio, averageSentenceLength);

  return {
    totalCharacters,
    charactersNoSpaces,
    paragraphCount,
    sentenceCount,
    kanjiRatio,
    averageSentenceLength,
    difficultyScore,
  };
}

/**
 * Gets a human-readable difficulty rating
 *
 * @param difficultyScore - The difficulty score (0-100)
 * @returns Difficulty rating text in Japanese
 */
export function getDifficultyRating(difficultyScore: number): string {
  if (difficultyScore <= DIFFICULTY_THRESHOLDS.EASY) {
    return '易しい';
  } else if (difficultyScore <= DIFFICULTY_THRESHOLDS.MEDIUM) {
    return '普通';
  } else {
    return '難しい';
  }
}
