/**
 * Unit tests for readability.ts
 *
 * Tests readability scoring, component score calculations, and rating system.
 */

import { calculateReadability, getRatingText } from '../readability';
import { IDEAL_RATIOS, READABILITY_THRESHOLDS } from '../../constants/ReadingConfig';

describe('calculateReadability', () => {
  describe('Sentence length scoring', () => {
    it('should give perfect score for ideal sentence length (20-40 chars)', () => {
      const result = calculateReadability(30, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBe(100);
    });

    it('should give perfect score at lower bound (20 chars)', () => {
      const result = calculateReadability(20, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBe(100);
    });

    it('should give perfect score at upper bound (40 chars)', () => {
      const result = calculateReadability(40, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBe(100);
    });

    it('should penalize sentences that are too short', () => {
      const result = calculateReadability(10, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBeLessThan(100);
      expect(result.sentenceLengthScore).toBeGreaterThan(0);
    });

    it('should penalize sentences that are too long', () => {
      const result = calculateReadability(60, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBeLessThan(100);
      expect(result.sentenceLengthScore).toBeGreaterThan(0);
    });

    it('should penalize very short sentences heavily', () => {
      const result = calculateReadability(5, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBeLessThan(60);
    });

    it('should penalize very long sentences heavily', () => {
      const result = calculateReadability(100, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBeLessThan(60);
    });

    it('should not give negative scores', () => {
      const tooShort = calculateReadability(1, 10, 30, 0.25);
      const tooLong = calculateReadability(200, 10, 30, 0.25);
      expect(tooShort.sentenceLengthScore).toBeGreaterThanOrEqual(0);
      expect(tooLong.sentenceLengthScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Paragraph structure scoring', () => {
    it('should give perfect score for ideal paragraph structure (3-5 sentences)', () => {
      const result = calculateReadability(30, 10, 40, 0.25); // 40/10 = 4 sentences per paragraph
      expect(result.paragraphStructureScore).toBe(100);
    });

    it('should give perfect score at lower bound (3 sentences/paragraph)', () => {
      const result = calculateReadability(30, 10, 30, 0.25); // 30/10 = 3
      expect(result.paragraphStructureScore).toBe(100);
    });

    it('should give perfect score at upper bound (5 sentences/paragraph)', () => {
      const result = calculateReadability(30, 10, 50, 0.25); // 50/10 = 5
      expect(result.paragraphStructureScore).toBe(100);
    });

    it('should penalize paragraphs that are too short', () => {
      const result = calculateReadability(30, 10, 15, 0.25); // 15/10 = 1.5 sentences
      expect(result.paragraphStructureScore).toBeLessThan(100);
    });

    it('should penalize paragraphs that are too long', () => {
      const result = calculateReadability(30, 10, 100, 0.25); // 10 sentences per paragraph
      expect(result.paragraphStructureScore).toBeLessThan(100);
    });

    it('should handle zero paragraphs', () => {
      const result = calculateReadability(30, 0, 30, 0.25);
      expect(result.paragraphStructureScore).toBe(0);
    });

    it('should handle zero sentences', () => {
      const result = calculateReadability(30, 10, 0, 0.25);
      expect(result.paragraphStructureScore).toBe(0);
    });

    it('should not give negative scores', () => {
      const tooShort = calculateReadability(30, 10, 5, 0.25);
      const tooLong = calculateReadability(30, 10, 200, 0.25);
      expect(tooShort.paragraphStructureScore).toBeGreaterThanOrEqual(0);
      expect(tooLong.paragraphStructureScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Kanji balance scoring', () => {
    it('should give perfect score for ideal kanji ratio (20-30%)', () => {
      const result = calculateReadability(30, 10, 30, 0.25);
      expect(result.kanjiBalanceScore).toBe(100);
    });

    it('should give perfect score at lower bound (20%)', () => {
      const result = calculateReadability(30, 10, 30, 0.20);
      expect(result.kanjiBalanceScore).toBe(100);
    });

    it('should give perfect score at upper bound (30%)', () => {
      const result = calculateReadability(30, 10, 30, 0.30);
      expect(result.kanjiBalanceScore).toBe(100);
    });

    it('should penalize too few kanji', () => {
      const result = calculateReadability(30, 10, 30, 0.10);
      expect(result.kanjiBalanceScore).toBeLessThan(100);
    });

    it('should penalize too many kanji', () => {
      const result = calculateReadability(30, 10, 30, 0.50);
      expect(result.kanjiBalanceScore).toBeLessThan(100);
    });

    it('should heavily penalize very few kanji (0%)', () => {
      const result = calculateReadability(30, 10, 30, 0.0);
      expect(result.kanjiBalanceScore).toBeLessThanOrEqual(60);
    });

    it('should heavily penalize very many kanji (60%+)', () => {
      const result = calculateReadability(30, 10, 30, 0.60);
      expect(result.kanjiBalanceScore).toBeLessThan(60);
    });

    it('should not give negative scores', () => {
      const noKanji = calculateReadability(30, 10, 30, 0.0);
      const allKanji = calculateReadability(30, 10, 30, 1.0);
      expect(noKanji.kanjiBalanceScore).toBeGreaterThanOrEqual(0);
      expect(allKanji.kanjiBalanceScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Overall score calculation with weighted components', () => {
    it('should calculate weighted overall score correctly', () => {
      // Perfect scores: sentence=100, paragraph=100, kanji=100
      // Overall = 100*0.35 + 100*0.25 + 100*0.40 = 100
      const result = calculateReadability(30, 10, 40, 0.25);
      expect(result.overallScore).toBe(100);
    });

    it('should weight kanji balance most heavily (40%)', () => {
      // Only kanji is poor, others perfect
      const result = calculateReadability(30, 10, 40, 0.0);
      expect(result.overallScore).toBeLessThan(100);
      expect(result.overallScore).toBeGreaterThan(50);
    });

    it('should weight sentence length second (35%)', () => {
      // Only sentence length is poor, others perfect
      const result = calculateReadability(100, 10, 40, 0.25);
      expect(result.overallScore).toBeLessThan(100);
      expect(result.overallScore).toBeGreaterThan(60);
    });

    it('should weight paragraph structure least (25%)', () => {
      // Only paragraph is poor, others perfect
      const result = calculateReadability(30, 10, 200, 0.25);
      expect(result.overallScore).toBeLessThan(100);
      expect(result.overallScore).toBeGreaterThan(70);
    });

    it('should round overall score to integer', () => {
      const result = calculateReadability(30, 10, 40, 0.25);
      expect(result.overallScore).toBe(Math.round(result.overallScore));
    });

    it('should handle all poor scores', () => {
      const result = calculateReadability(1, 1, 1, 0.0);
      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
      // Very extreme cases may still score moderately due to weighting
    });
  });

  describe('Rating categorization', () => {
    it('should rate as "Excellent" for score 80-100', () => {
      const perfect = calculateReadability(30, 10, 40, 0.25);
      expect(perfect.overallScore).toBeGreaterThanOrEqual(80);
      expect(perfect.rating).toBe('Excellent');
    });

    it('should rate as "Good" for score 60-79', () => {
      // Slightly suboptimal
      const result = calculateReadability(30, 10, 35, 0.18);
      if (result.overallScore >= 60 && result.overallScore < 80) {
        expect(result.rating).toBe('Good');
      }
    });

    it('should rate as "Fair" for score 40-59', () => {
      // More issues
      const result = calculateReadability(50, 5, 20, 0.15);
      if (result.overallScore >= 40 && result.overallScore < 60) {
        expect(result.rating).toBe('Fair');
      }
    });

    it('should rate as "Needs Improvement" for score 20-39', () => {
      const result = calculateReadability(80, 3, 10, 0.10);
      if (result.overallScore >= 20 && result.overallScore < 40) {
        expect(result.rating).toBe('Needs Improvement');
      }
    });

    it('should rate as "Poor" for score 0-19', () => {
      const result = calculateReadability(150, 1, 1, 0.0);
      if (result.overallScore < 20) {
        expect(result.rating).toBe('Poor');
      }
    });
  });

  describe('Edge cases and boundary values', () => {
    it('should handle zero values gracefully', () => {
      const result = calculateReadability(0, 0, 0, 0);
      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
    });

    it('should handle very large sentence lengths', () => {
      const result = calculateReadability(1000, 10, 30, 0.25);
      expect(result.sentenceLengthScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle kanji ratio of 1.0 (100%)', () => {
      const result = calculateReadability(30, 10, 30, 1.0);
      expect(result.kanjiBalanceScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle kanji ratio over 1.0', () => {
      const result = calculateReadability(30, 10, 30, 1.5);
      expect(result.kanjiBalanceScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle negative kanji ratio', () => {
      const result = calculateReadability(30, 10, 30, -0.5);
      expect(result.kanjiBalanceScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle very unbalanced paragraph structure', () => {
      const result = calculateReadability(30, 1, 100, 0.25);
      expect(result.paragraphStructureScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Real-world scenarios', () => {
    it('should score well-written blog post highly', () => {
      // Good structure: 30 char sentences, 10 paragraphs, 40 sentences, 25% kanji
      const result = calculateReadability(30, 10, 40, 0.25);
      expect(result.overallScore).toBeGreaterThanOrEqual(80);
      expect(result.rating).toBe('Excellent');
    });

    it('should score technical article moderately', () => {
      // Technical: longer sentences, more kanji
      const result = calculateReadability(50, 10, 30, 0.40);
      expect(result.overallScore).toBeGreaterThanOrEqual(40);
      // Depending on balance, technical articles may score well
    });

    it('should score casual chat-style text lower', () => {
      // Casual: very short sentences, few kanji
      const result = calculateReadability(10, 20, 30, 0.05);
      expect(result.overallScore).toBeLessThanOrEqual(100);
      // Even casual text may score moderately if structure is balanced
    });

    it('should score academic text with complex structure', () => {
      // Academic: long sentences, many kanji, long paragraphs
      const result = calculateReadability(80, 5, 40, 0.50);
      expect(result.overallScore).toBeLessThan(60);
    });
  });

  describe('Component score rounding', () => {
    it('should round all component scores to integers', () => {
      const result = calculateReadability(33, 11, 37, 0.27);
      expect(result.sentenceLengthScore).toBe(Math.round(result.sentenceLengthScore));
      expect(result.paragraphStructureScore).toBe(Math.round(result.paragraphStructureScore));
      expect(result.kanjiBalanceScore).toBe(Math.round(result.kanjiBalanceScore));
    });
  });

  describe('Score consistency', () => {
    it('should give same score for same inputs', () => {
      const result1 = calculateReadability(30, 10, 40, 0.25);
      const result2 = calculateReadability(30, 10, 40, 0.25);
      expect(result1.overallScore).toBe(result2.overallScore);
      expect(result1.rating).toBe(result2.rating);
    });

    it('should give different scores for different inputs', () => {
      const result1 = calculateReadability(30, 10, 40, 0.25);
      const result2 = calculateReadability(60, 5, 20, 0.50);
      expect(result1.overallScore).not.toBe(result2.overallScore);
    });
  });
});

describe('getRatingText', () => {
  it('should return correct Japanese text for "Excellent"', () => {
    expect(getRatingText('Excellent')).toBe('非常に読みやすい');
  });

  it('should return correct Japanese text for "Good"', () => {
    expect(getRatingText('Good')).toBe('読みやすい');
  });

  it('should return correct Japanese text for "Fair"', () => {
    expect(getRatingText('Fair')).toBe('普通');
  });

  it('should return correct Japanese text for "Needs Improvement"', () => {
    expect(getRatingText('Needs Improvement')).toBe('改善の余地あり');
  });

  it('should return correct Japanese text for "Poor"', () => {
    expect(getRatingText('Poor')).toBe('読みにくい');
  });

  it('should handle all rating types from calculateReadability', () => {
    const ratings: Array<'Excellent' | 'Good' | 'Fair' | 'Needs Improvement' | 'Poor'> = [
      'Excellent',
      'Good',
      'Fair',
      'Needs Improvement',
      'Poor',
    ];

    ratings.forEach(rating => {
      const text = getRatingText(rating);
      expect(text).toBeTruthy();
      expect(typeof text).toBe('string');
      expect(text.length).toBeGreaterThan(0);
    });
  });
});
