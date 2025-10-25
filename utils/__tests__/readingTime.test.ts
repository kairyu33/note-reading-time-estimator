/**
 * Unit tests for readingTime.ts
 *
 * Tests reading time calculation, formatting, and completion rate estimation.
 */

import {
  calculateReadingTime,
  formatReadingTime,
  estimateCompletionRate,
} from '../readingTime';
import { READING_SPEED } from '../../constants/ReadingConfig';

describe('calculateReadingTime', () => {
  describe('Zero and empty input handling', () => {
    it('should return zero time for zero characters', () => {
      const result = calculateReadingTime(0, 50);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.totalSeconds).toBe(0);
      expect(result.wordsPerMinute).toBe(READING_SPEED.AVERAGE_CPM);
    });

    it('should handle negative character count gracefully', () => {
      const result = calculateReadingTime(-100, 50);
      expect(result.totalSeconds).toBeLessThanOrEqual(0);
    });
  });

  describe('Reading speed selection based on difficulty', () => {
    it('should use MAX_CPM for easy text (difficulty 0-33)', () => {
      const result = calculateReadingTime(600, 20); // Easy difficulty
      expect(result.wordsPerMinute).toBe(READING_SPEED.MAX_CPM);
      expect(result.minutes).toBe(1); // 600 chars / 600 cpm = 1 min
    });

    it('should use AVERAGE_CPM for medium difficulty (34-66)', () => {
      const result = calculateReadingTime(500, 50); // Medium difficulty
      expect(result.wordsPerMinute).toBe(READING_SPEED.AVERAGE_CPM);
      expect(result.minutes).toBe(1); // 500 chars / 500 cpm = 1 min
    });

    it('should use MIN_CPM for difficult text (67-100)', () => {
      const result = calculateReadingTime(400, 80); // Difficult
      expect(result.wordsPerMinute).toBe(READING_SPEED.MIN_CPM);
      expect(result.minutes).toBe(1); // 400 chars / 400 cpm = 1 min
    });

    it('should handle boundary difficulty scores', () => {
      const easy = calculateReadingTime(600, 33);
      expect(easy.wordsPerMinute).toBe(READING_SPEED.MAX_CPM);

      const medium = calculateReadingTime(500, 34);
      expect(medium.wordsPerMinute).toBe(READING_SPEED.AVERAGE_CPM);

      const difficult = calculateReadingTime(400, 67);
      expect(difficult.wordsPerMinute).toBe(READING_SPEED.MIN_CPM);
    });
  });

  describe('Time calculation accuracy', () => {
    it('should calculate correct minutes and seconds for exact minute', () => {
      const result = calculateReadingTime(500, 50); // 500 chars at 500 cpm = 1 min
      expect(result.minutes).toBe(1);
      expect(result.seconds).toBe(0);
      expect(result.totalSeconds).toBe(60);
    });

    it('should calculate correct time for fractional minutes', () => {
      const result = calculateReadingTime(750, 50); // 750 chars at 500 cpm = 1.5 min = 1:30
      expect(result.minutes).toBe(1);
      expect(result.seconds).toBe(30);
      expect(result.totalSeconds).toBe(90);
    });

    it('should round seconds correctly', () => {
      // 525 chars at 500 cpm = 1.05 min = 63 seconds = 1:03
      const result = calculateReadingTime(525, 50);
      expect(result.totalSeconds).toBeCloseTo(63, 0);
    });

    it('should handle very short text (under 1 minute)', () => {
      const result = calculateReadingTime(250, 50); // 250 chars at 500 cpm = 30 seconds
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(30);
    });

    it('should handle very long text', () => {
      const result = calculateReadingTime(10000, 50); // 10000 chars at 500 cpm = 20 minutes
      expect(result.minutes).toBeGreaterThanOrEqual(20);
    });
  });

  describe('Break time calculation for long texts', () => {
    it('should add break time for text over 3000 characters', () => {
      // 3000 chars = 6 min at 500 cpm = 360 sec
      // 1 break point (3000/3000 = 1) = 30 sec
      // Total = 390 sec = 6 min 30 sec
      const result = calculateReadingTime(3000, 50);
      expect(result.totalSeconds).toBeGreaterThan(360);
      expect(result.totalSeconds).toBeCloseTo(390, -1);
    });

    it('should add multiple breaks for very long text', () => {
      // 6000 chars at 500 cpm = 12 min = 720 sec
      // 2 break points (6000/3000 = 2) = 60 sec
      // Total = 780 sec = 13 min
      const result = calculateReadingTime(6000, 50);
      expect(result.totalSeconds).toBeGreaterThan(720);
      expect(result.minutes).toBeGreaterThanOrEqual(13);
    });

    it('should not add break time for text under 3000 characters', () => {
      // 2999 chars = ~6 min at 500 cpm
      // 0 break points (2999/3000 = 0)
      const result = calculateReadingTime(2999, 50);
      const baseTime = Math.round((2999 / 500) * 60);
      expect(result.totalSeconds).toBe(baseTime);
    });

    it('should calculate break time correctly at boundaries', () => {
      const justUnder = calculateReadingTime(2999, 50);
      const justOver = calculateReadingTime(3001, 50);
      // justOver should have 30 more seconds of break time
      expect(justOver.totalSeconds).toBeGreaterThan(justUnder.totalSeconds);
    });
  });

  describe('Different difficulty levels', () => {
    it('should take longer for difficult text with same character count', () => {
      const easy = calculateReadingTime(1000, 20); // 1000/600 = 1.67 min
      const difficult = calculateReadingTime(1000, 80); // 1000/400 = 2.5 min
      expect(difficult.totalSeconds).toBeGreaterThan(easy.totalSeconds);
    });

    it('should calculate realistic reading time for easy blog post', () => {
      // 1500 characters, easy difficulty
      const result = calculateReadingTime(1500, 25);
      expect(result.minutes).toBeGreaterThanOrEqual(2);
      expect(result.minutes).toBeLessThanOrEqual(3);
    });

    it('should calculate realistic reading time for technical article', () => {
      // 3000 characters, difficult
      const result = calculateReadingTime(3000, 75);
      expect(result.minutes).toBeGreaterThanOrEqual(7);
      expect(result.minutes).toBeLessThanOrEqual(9);
    });
  });

  describe('Edge cases', () => {
    it('should handle exactly 1 character', () => {
      const result = calculateReadingTime(1, 50);
      // 1 char at 500 cpm = 0.002 minutes = 0.12 seconds, rounds to 0
      expect(result.totalSeconds).toBeGreaterThanOrEqual(0);
      expect(result.minutes).toBe(0);
    });

    it('should handle very high difficulty (100)', () => {
      const result = calculateReadingTime(400, 100);
      expect(result.wordsPerMinute).toBe(READING_SPEED.MIN_CPM);
    });

    it('should handle very low difficulty (0)', () => {
      const result = calculateReadingTime(600, 0);
      expect(result.wordsPerMinute).toBe(READING_SPEED.MAX_CPM);
    });

    it('should handle difficulty beyond normal range', () => {
      const overMax = calculateReadingTime(500, 150);
      expect(overMax.wordsPerMinute).toBe(READING_SPEED.MIN_CPM);

      const underMin = calculateReadingTime(500, -50);
      expect(underMin.wordsPerMinute).toBe(READING_SPEED.MAX_CPM);
    });
  });

  describe('Real-world scenarios', () => {
    it('should calculate realistic time for short note article (1000 chars)', () => {
      const result = calculateReadingTime(1000, 45);
      expect(result.minutes).toBeGreaterThanOrEqual(1);
      expect(result.minutes).toBeLessThanOrEqual(3);
    });

    it('should calculate realistic time for medium article (2500 chars)', () => {
      const result = calculateReadingTime(2500, 50);
      expect(result.minutes).toBeGreaterThanOrEqual(4);
      expect(result.minutes).toBeLessThanOrEqual(6);
    });

    it('should calculate realistic time for long article (5000 chars)', () => {
      const result = calculateReadingTime(5000, 55);
      expect(result.minutes).toBeGreaterThanOrEqual(10);
      expect(result.minutes).toBeLessThanOrEqual(12);
    });
  });
});

describe('formatReadingTime', () => {
  it('should format time under 60 seconds as "1分未満"', () => {
    const time = { minutes: 0, seconds: 30, totalSeconds: 30, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('1分未満');
  });

  it('should format exactly 60 seconds as "約1分"', () => {
    const time = { minutes: 1, seconds: 0, totalSeconds: 60, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('約1分');
  });

  it('should format time with minutes and seconds', () => {
    const time = { minutes: 3, seconds: 30, totalSeconds: 210, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('約3分30秒');
  });

  it('should format time with zero seconds as minutes only', () => {
    const time = { minutes: 5, seconds: 0, totalSeconds: 300, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('約5分');
  });

  it('should handle 59 seconds as "1分未満"', () => {
    const time = { minutes: 0, seconds: 59, totalSeconds: 59, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('1分未満');
  });

  it('should handle long reading times', () => {
    const time = { minutes: 15, seconds: 45, totalSeconds: 945, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('約15分45秒');
  });

  it('should handle 1 second remaining', () => {
    const time = { minutes: 2, seconds: 1, totalSeconds: 121, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('約2分1秒');
  });

  it('should handle exactly 0 seconds', () => {
    const time = { minutes: 0, seconds: 0, totalSeconds: 0, wordsPerMinute: 500 };
    expect(formatReadingTime(time)).toBe('1分未満');
  });
});

describe('estimateCompletionRate', () => {
  describe('Very short articles (0-3 minutes)', () => {
    it('should return 85% for 1 minute article', () => {
      expect(estimateCompletionRate(60)).toBe(85);
    });

    it('should return 85% for 3 minute article', () => {
      expect(estimateCompletionRate(180)).toBe(85);
    });

    it('should return 85% for 30 second article', () => {
      expect(estimateCompletionRate(30)).toBe(85);
    });
  });

  describe('Sweet spot articles (3-5 minutes)', () => {
    it('should return 70% for 4 minute article', () => {
      expect(estimateCompletionRate(240)).toBe(70);
    });

    it('should return 70% for 5 minute article', () => {
      expect(estimateCompletionRate(300)).toBe(70);
    });

    it('should return 70% at exactly 3 minutes', () => {
      expect(estimateCompletionRate(181)).toBe(70);
    });
  });

  describe('Medium length articles (5-10 minutes)', () => {
    it('should return 50% for 7 minute article', () => {
      expect(estimateCompletionRate(420)).toBe(50);
    });

    it('should return 50% for 10 minute article', () => {
      expect(estimateCompletionRate(600)).toBe(50);
    });
  });

  describe('Long articles (10-15 minutes)', () => {
    it('should return 30% for 12 minute article', () => {
      expect(estimateCompletionRate(720)).toBe(30);
    });

    it('should return 30% for 15 minute article', () => {
      expect(estimateCompletionRate(900)).toBe(30);
    });
  });

  describe('Very long articles (15+ minutes)', () => {
    it('should return 15% for 20 minute article', () => {
      expect(estimateCompletionRate(1200)).toBe(15);
    });

    it('should return 15% for 30 minute article', () => {
      expect(estimateCompletionRate(1800)).toBe(15);
    });

    it('should return 15% for 1 hour article', () => {
      expect(estimateCompletionRate(3600)).toBe(15);
    });
  });

  describe('Boundary values', () => {
    it('should handle exactly 3 minutes (180 seconds)', () => {
      expect(estimateCompletionRate(180)).toBe(85);
      expect(estimateCompletionRate(181)).toBe(70);
    });

    it('should handle exactly 5 minutes (300 seconds)', () => {
      expect(estimateCompletionRate(300)).toBe(70);
      expect(estimateCompletionRate(301)).toBe(50);
    });

    it('should handle exactly 10 minutes (600 seconds)', () => {
      expect(estimateCompletionRate(600)).toBe(50);
      expect(estimateCompletionRate(601)).toBe(30);
    });

    it('should handle exactly 15 minutes (900 seconds)', () => {
      expect(estimateCompletionRate(900)).toBe(30);
      expect(estimateCompletionRate(901)).toBe(15);
    });
  });

  describe('Edge cases', () => {
    it('should handle 0 seconds', () => {
      expect(estimateCompletionRate(0)).toBe(85);
    });

    it('should handle negative values', () => {
      expect(estimateCompletionRate(-60)).toBe(85);
    });

    it('should handle very large values', () => {
      expect(estimateCompletionRate(10000)).toBe(15);
    });

    it('should handle fractional seconds', () => {
      expect(estimateCompletionRate(90.5)).toBe(85);
    });
  });

  describe('Realistic scenarios', () => {
    it('should give high completion for quick reads', () => {
      const twoMinutes = estimateCompletionRate(120);
      expect(twoMinutes).toBeGreaterThanOrEqual(70);
    });

    it('should give medium completion for standard articles', () => {
      const sevenMinutes = estimateCompletionRate(420);
      expect(sevenMinutes).toBeGreaterThanOrEqual(30);
      expect(sevenMinutes).toBeLessThanOrEqual(70);
    });

    it('should give low completion for long form content', () => {
      const twentyMinutes = estimateCompletionRate(1200);
      expect(twentyMinutes).toBeLessThanOrEqual(30);
    });
  });
});
