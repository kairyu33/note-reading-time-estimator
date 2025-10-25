/**
 * Readability scoring utilities
 *
 * Evaluates text readability based on multiple factors and provides
 * an overall score with detailed breakdowns.
 */

import { ReadabilityResult } from '../types/analysis';
import {
  IDEAL_RATIOS,
  SCORING_WEIGHTS,
  READABILITY_THRESHOLDS,
} from '../constants/ReadingConfig';

/**
 * Calculates sentence length score (0-100)
 *
 * Ideal Japanese sentence length is 20-40 characters.
 * Shorter or longer sentences reduce readability.
 *
 * @param averageSentenceLength - Average characters per sentence
 * @returns Score from 0 (worst) to 100 (best)
 */
function calculateSentenceLengthScore(averageSentenceLength: number): number {
  const { SENTENCE_LENGTH_MIN, SENTENCE_LENGTH_MAX } = IDEAL_RATIOS;

  if (averageSentenceLength >= SENTENCE_LENGTH_MIN &&
      averageSentenceLength <= SENTENCE_LENGTH_MAX) {
    // Perfect range
    return 100;
  } else if (averageSentenceLength < SENTENCE_LENGTH_MIN) {
    // Too short - choppy reading
    const deviation = SENTENCE_LENGTH_MIN - averageSentenceLength;
    return Math.max(0, 100 - (deviation * 3));
  } else {
    // Too long - difficult to follow
    const deviation = averageSentenceLength - SENTENCE_LENGTH_MAX;
    return Math.max(0, 100 - (deviation * 2));
  }
}

/**
 * Calculates paragraph structure score (0-100)
 *
 * Ideal paragraph has 3-5 sentences.
 *
 * @param paragraphCount - Number of paragraphs
 * @param sentenceCount - Number of sentences
 * @returns Score from 0 (worst) to 100 (best)
 */
function calculateParagraphStructureScore(
  paragraphCount: number,
  sentenceCount: number
): number {
  if (paragraphCount === 0 || sentenceCount === 0) {
    return 0;
  }

  const sentencesPerParagraph = sentenceCount / paragraphCount;
  const { SENTENCES_PER_PARAGRAPH_MIN, SENTENCES_PER_PARAGRAPH_MAX } = IDEAL_RATIOS;

  if (sentencesPerParagraph >= SENTENCES_PER_PARAGRAPH_MIN &&
      sentencesPerParagraph <= SENTENCES_PER_PARAGRAPH_MAX) {
    // Perfect range
    return 100;
  } else if (sentencesPerParagraph < SENTENCES_PER_PARAGRAPH_MIN) {
    // Too few sentences per paragraph - may feel fragmented
    const deviation = SENTENCES_PER_PARAGRAPH_MIN - sentencesPerParagraph;
    return Math.max(0, 100 - (deviation * 15));
  } else {
    // Too many sentences per paragraph - may feel overwhelming
    const deviation = sentencesPerParagraph - SENTENCES_PER_PARAGRAPH_MAX;
    return Math.max(0, 100 - (deviation * 10));
  }
}

/**
 * Calculates kanji balance score (0-100)
 *
 * Ideal kanji ratio is 20-30% for optimal readability.
 *
 * @param kanjiRatio - Ratio of kanji to total characters (0-1)
 * @returns Score from 0 (worst) to 100 (best)
 */
function calculateKanjiBalanceScore(kanjiRatio: number): number {
  const { KANJI_RATIO_MIN, KANJI_RATIO_MAX } = IDEAL_RATIOS;

  if (kanjiRatio >= KANJI_RATIO_MIN && kanjiRatio <= KANJI_RATIO_MAX) {
    // Perfect range
    return 100;
  } else if (kanjiRatio < KANJI_RATIO_MIN) {
    // Too few kanji - may seem childish or lack precision
    const deviation = KANJI_RATIO_MIN - kanjiRatio;
    return Math.max(0, 100 - (deviation * 200)); // Penalize heavily
  } else {
    // Too many kanji - difficult to read
    const deviation = kanjiRatio - KANJI_RATIO_MAX;
    return Math.max(0, 100 - (deviation * 150)); // Penalize very heavily
  }
}

/**
 * Determines readability rating based on overall score
 *
 * @param score - Overall readability score (0-100)
 * @returns Rating category
 */
function getReadabilityRating(
  score: number
): 'Excellent' | 'Good' | 'Fair' | 'Needs Improvement' | 'Poor' {
  if (score >= READABILITY_THRESHOLDS.EXCELLENT) {
    return 'Excellent';
  } else if (score >= READABILITY_THRESHOLDS.GOOD) {
    return 'Good';
  } else if (score >= READABILITY_THRESHOLDS.FAIR) {
    return 'Fair';
  } else if (score >= READABILITY_THRESHOLDS.NEEDS_IMPROVEMENT) {
    return 'Needs Improvement';
  } else {
    return 'Poor';
  }
}

/**
 * Calculates comprehensive readability score for Japanese text
 *
 * Evaluates multiple factors:
 * - Sentence length (35% weight)
 * - Paragraph structure (25% weight)
 * - Kanji balance (40% weight)
 *
 * @param averageSentenceLength - Average characters per sentence
 * @param paragraphCount - Number of paragraphs
 * @param sentenceCount - Number of sentences
 * @param kanjiRatio - Ratio of kanji to total characters
 * @returns Comprehensive readability result with scores and rating
 *
 * @example
 * ```typescript
 * const result = calculateReadability(35, 5, 15, 0.25);
 * console.log(result.overallScore); // e.g., 85
 * console.log(result.rating); // "Excellent"
 * ```
 */
export function calculateReadability(
  averageSentenceLength: number,
  paragraphCount: number,
  sentenceCount: number,
  kanjiRatio: number
): ReadabilityResult {
  const sentenceLengthScore = calculateSentenceLengthScore(averageSentenceLength);
  const paragraphStructureScore = calculateParagraphStructureScore(
    paragraphCount,
    sentenceCount
  );
  const kanjiBalanceScore = calculateKanjiBalanceScore(kanjiRatio);

  // Calculate weighted overall score
  const overallScore = Math.round(
    sentenceLengthScore * SCORING_WEIGHTS.SENTENCE_LENGTH +
    paragraphStructureScore * SCORING_WEIGHTS.PARAGRAPH_STRUCTURE +
    kanjiBalanceScore * SCORING_WEIGHTS.KANJI_BALANCE
  );

  const rating = getReadabilityRating(overallScore);

  return {
    overallScore,
    sentenceLengthScore: Math.round(sentenceLengthScore),
    paragraphStructureScore: Math.round(paragraphStructureScore),
    kanjiBalanceScore: Math.round(kanjiBalanceScore),
    rating,
  };
}

/**
 * Gets Japanese rating text for display
 *
 * @param rating - Rating category
 * @returns Japanese text representation
 */
export function getRatingText(rating: ReadabilityResult['rating']): string {
  const ratingMap = {
    'Excellent': '非常に読みやすい',
    'Good': '読みやすい',
    'Fair': '普通',
    'Needs Improvement': '改善の余地あり',
    'Poor': '読みにくい',
  };

  return ratingMap[rating];
}
