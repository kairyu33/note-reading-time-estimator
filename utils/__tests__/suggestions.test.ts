/**
 * Unit tests for suggestions.ts
 *
 * Tests suggestion generation logic, severity classification, and utility functions.
 */

import {
  generateSuggestions,
  getSeverityColor,
  getSuggestionIcon,
} from '../suggestions';

describe('generateSuggestions', () => {
  describe('Sentence length suggestions', () => {
    it('should suggest shortening for very long sentences (60+ chars)', () => {
      const suggestions = generateSuggestions(65, 10, 30, 0.25, 2000, 60);
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion).toBeDefined();
      expect(sentenceSuggestion?.severity).toBe('high');
      expect(sentenceSuggestion?.message).toContain('長すぎます');
    });

    it('should suggest shortening for moderately long sentences (40-60 chars)', () => {
      const suggestions = generateSuggestions(45, 10, 30, 0.25, 2000, 60);
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion).toBeDefined();
      expect(sentenceSuggestion?.severity).toBe('medium');
      expect(sentenceSuggestion?.message).toContain('やや長め');
    });

    it('should suggest combining for very short sentences (< 15 chars)', () => {
      const suggestions = generateSuggestions(10, 10, 30, 0.25, 2000, 60);
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion).toBeDefined();
      expect(sentenceSuggestion?.severity).toBe('low');
      expect(sentenceSuggestion?.message).toContain('短すぎます');
    });

    it('should not suggest anything for ideal sentence length (20-40 chars)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 80);
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion).toBeUndefined();
    });

    it('should include average sentence length in message', () => {
      const suggestions = generateSuggestions(70, 10, 30, 0.25, 2000, 60);
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion?.message).toContain('70');
    });
  });

  describe('Paragraph structure suggestions', () => {
    it('should suggest splitting very long paragraphs (8+ sentences)', () => {
      const suggestions = generateSuggestions(30, 10, 90, 0.25, 2000, 60); // 90/10 = 9 sentences per paragraph
      const paragraphSuggestion = suggestions.find(s => s.type === 'paragraph');
      expect(paragraphSuggestion).toBeDefined();
      expect(paragraphSuggestion?.severity).toBe('high');
      expect(paragraphSuggestion?.message).toContain('長すぎます');
    });

    it('should suggest splitting moderately long paragraphs (5-8 sentences)', () => {
      const suggestions = generateSuggestions(30, 10, 60, 0.25, 2000, 60); // 60/10 = 6 sentences
      const paragraphSuggestion = suggestions.find(s => s.type === 'paragraph');
      expect(paragraphSuggestion).toBeDefined();
      expect(paragraphSuggestion?.severity).toBe('medium');
      expect(paragraphSuggestion?.message).toContain('やや長め');
    });

    it('should suggest combining very short paragraphs (< 2 sentences)', () => {
      const suggestions = generateSuggestions(30, 20, 30, 0.25, 2000, 60); // 30/20 = 1.5 sentences
      const paragraphSuggestion = suggestions.find(s => s.type === 'paragraph');
      expect(paragraphSuggestion).toBeDefined();
      expect(paragraphSuggestion?.severity).toBe('low');
      expect(paragraphSuggestion?.message).toContain('短すぎます');
    });

    it('should not suggest anything for ideal paragraph structure (3-5 sentences)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 80);
      const paragraphSuggestion = suggestions.find(s => s.type === 'paragraph');
      expect(paragraphSuggestion).toBeUndefined();
    });

    it('should handle zero paragraphs gracefully', () => {
      const suggestions = generateSuggestions(30, 0, 30, 0.25, 2000, 60);
      const paragraphSuggestion = suggestions.find(s => s.type === 'paragraph');
      expect(paragraphSuggestion).toBeUndefined();
    });
  });

  describe('Kanji balance suggestions', () => {
    it('should suggest reducing for very high kanji ratio (45%+)', () => {
      const suggestions = generateSuggestions(30, 10, 30, 0.50, 2000, 60);
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      expect(kanjiSuggestion).toBeDefined();
      expect(kanjiSuggestion?.severity).toBe('high');
      expect(kanjiSuggestion?.message).toContain('多すぎます');
      expect(kanjiSuggestion?.message).toContain('50%');
    });

    it('should suggest reducing for moderately high kanji ratio (30-45%)', () => {
      const suggestions = generateSuggestions(30, 10, 30, 0.35, 2000, 60);
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      expect(kanjiSuggestion).toBeDefined();
      expect(kanjiSuggestion?.severity).toBe('medium');
      expect(kanjiSuggestion?.message).toContain('やや多め');
    });

    it('should suggest increasing for very low kanji ratio (< 10%)', () => {
      const suggestions = generateSuggestions(30, 10, 30, 0.05, 2000, 60);
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      expect(kanjiSuggestion).toBeDefined();
      expect(kanjiSuggestion?.severity).toBe('medium');
      expect(kanjiSuggestion?.message).toContain('少なすぎます');
    });

    it('should not suggest anything for ideal kanji ratio (20-30%)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 80);
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      expect(kanjiSuggestion).toBeUndefined();
    });

    it('should include percentage in kanji suggestion message', () => {
      const suggestions = generateSuggestions(30, 10, 30, 0.50, 2000, 60);
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      expect(kanjiSuggestion?.message).toContain('50%');
    });
  });

  describe('General suggestions', () => {
    it('should warn about very long articles (10000+ chars)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 12000, 60);
      const generalSuggestion = suggestions.find(s => s.id === 'general-too-long');
      expect(generalSuggestion).toBeDefined();
      expect(generalSuggestion?.severity).toBe('medium');
      expect(generalSuggestion?.message).toContain('長すぎます');
    });

    it('should warn about very short articles (< 500 chars)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 400, 60);
      const generalSuggestion = suggestions.find(s => s.id === 'general-too-short');
      expect(generalSuggestion).toBeDefined();
      expect(generalSuggestion?.severity).toBe('low');
      expect(generalSuggestion?.message).toContain('短すぎます');
    });

    it('should congratulate excellent readability (80+)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 85);
      const excellentSuggestion = suggestions.find(s => s.id === 'general-excellent');
      expect(excellentSuggestion).toBeDefined();
      expect(excellentSuggestion?.message).toContain('素晴らしい');
    });

    it('should suggest improvement for poor readability (< 40)', () => {
      const suggestions = generateSuggestions(80, 5, 20, 0.50, 2000, 35);
      const improvementSuggestion = suggestions.find(s => s.id === 'general-needs-improvement');
      expect(improvementSuggestion).toBeDefined();
      expect(improvementSuggestion?.severity).toBe('high');
      expect(improvementSuggestion?.message).toContain('改善が必要');
    });

    it('should praise optimal articles (1000-3000 chars with good readability)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 70);
      const optimalSuggestion = suggestions.find(s => s.id === 'general-optimal');
      expect(optimalSuggestion).toBeDefined();
      expect(optimalSuggestion?.message).toContain('完読率が高い');
    });

    it('should not show optimal for long articles even with good readability', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 5000, 70);
      const optimalSuggestion = suggestions.find(s => s.id === 'general-optimal');
      expect(optimalSuggestion).toBeUndefined();
    });
  });

  describe('Suggestion prioritization', () => {
    it('should sort suggestions by severity (high > medium > low)', () => {
      const suggestions = generateSuggestions(70, 5, 90, 0.50, 15000, 30);

      let lastSeverityOrder = -1;
      const severityOrder = { high: 0, medium: 1, low: 2 };

      suggestions.forEach(suggestion => {
        const currentOrder = severityOrder[suggestion.severity];
        expect(currentOrder).toBeGreaterThanOrEqual(lastSeverityOrder);
        lastSeverityOrder = currentOrder;
      });
    });

    it('should place high severity suggestions first', () => {
      const suggestions = generateSuggestions(70, 5, 90, 0.50, 15000, 30);
      const firstSuggestion = suggestions[0];
      if (firstSuggestion) {
        expect(firstSuggestion.severity).toBe('high');
      }
    });

    it('should group same severity suggestions together', () => {
      const suggestions = generateSuggestions(70, 5, 90, 0.50, 15000, 30);

      let currentSeverity = suggestions[0]?.severity;
      suggestions.forEach(suggestion => {
        if (suggestion.severity !== currentSeverity) {
          // Severity changed, ensure it's lower priority
          const severityOrder = { high: 0, medium: 1, low: 2 };
          expect(severityOrder[suggestion.severity]).toBeGreaterThan(
            severityOrder[currentSeverity as 'high' | 'medium' | 'low']
          );
          currentSeverity = suggestion.severity;
        }
      });
    });
  });

  describe('Suggestion uniqueness', () => {
    it('should have unique IDs for all suggestions', () => {
      const suggestions = generateSuggestions(70, 5, 90, 0.50, 15000, 30);
      const ids = suggestions.map(s => s.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should not duplicate suggestions', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 80);
      const messages = suggestions.map(s => s.message);
      const uniqueMessages = new Set(messages);
      expect(uniqueMessages.size).toBe(messages.length);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero values gracefully', () => {
      const suggestions = generateSuggestions(0, 0, 0, 0, 0, 0);
      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle extreme values', () => {
      const suggestions = generateSuggestions(1000, 1, 1000, 1.0, 100000, 100);
      expect(Array.isArray(suggestions)).toBe(true);
      suggestions.forEach(s => {
        expect(s.id).toBeTruthy();
        expect(s.type).toBeTruthy();
        expect(s.severity).toBeTruthy();
        expect(s.message).toBeTruthy();
      });
    });

    it('should handle perfect article (no suggestions needed)', () => {
      const suggestions = generateSuggestions(30, 10, 40, 0.25, 2000, 90);
      // Should only have positive feedback
      const negativeSuggestions = suggestions.filter(
        s => s.severity === 'high' || s.severity === 'medium'
      );
      expect(negativeSuggestions.length).toBe(0);
    });
  });

  describe('Suggestion detail messages', () => {
    it('should include helpful details for each suggestion', () => {
      const suggestions = generateSuggestions(70, 5, 90, 0.50, 15000, 30);
      suggestions.forEach(suggestion => {
        expect(suggestion.message).toBeTruthy();
        expect(typeof suggestion.message).toBe('string');
        if (suggestion.detail) {
          expect(typeof suggestion.detail).toBe('string');
          expect(suggestion.detail.length).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('Real-world scenarios', () => {
    it('should provide helpful suggestions for beginner blogger', () => {
      // Short sentences, few kanji, short article
      const suggestions = generateSuggestions(15, 20, 40, 0.10, 800, 55);
      // May or may not have suggestions depending on the scoring
      expect(Array.isArray(suggestions)).toBe(true);

      // Check if specific suggestions exist when appropriate
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');
      const lengthSuggestion = suggestions.find(s => s.id === 'general-too-short');

      // These suggestions should exist if the thresholds are met
      if (lengthSuggestion) {
        expect(lengthSuggestion.message).toContain('短すぎます');
      }
    });

    it('should provide helpful suggestions for academic writer', () => {
      // Long sentences, many kanji, long paragraphs
      const suggestions = generateSuggestions(80, 5, 50, 0.55, 8000, 35);
      expect(suggestions.length).toBeGreaterThan(0);

      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      const kanjiSuggestion = suggestions.find(s => s.type === 'kanji');

      expect(sentenceSuggestion).toBeDefined(); // Should suggest shorter sentences
      expect(kanjiSuggestion).toBeDefined(); // Should suggest fewer kanji
    });

    it('should give minimal suggestions for well-crafted article', () => {
      const suggestions = generateSuggestions(32, 12, 48, 0.24, 2200, 85);
      const negativeSuggestions = suggestions.filter(s => s.severity !== 'low');
      expect(negativeSuggestions.length).toBeLessThan(2);
    });
  });
});

describe('getSeverityColor', () => {
  it('should return red for high severity', () => {
    expect(getSeverityColor('high')).toBe('#ef4444');
  });

  it('should return amber for medium severity', () => {
    expect(getSeverityColor('medium')).toBe('#f59e0b');
  });

  it('should return blue for low severity', () => {
    expect(getSeverityColor('low')).toBe('#3b82f6');
  });

  it('should return valid hex colors', () => {
    const colors = [
      getSeverityColor('high'),
      getSeverityColor('medium'),
      getSeverityColor('low'),
    ];

    colors.forEach(color => {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });
});

describe('getSuggestionIcon', () => {
  it('should return "text" for sentence type', () => {
    expect(getSuggestionIcon('sentence')).toBe('text');
  });

  it('should return "list" for paragraph type', () => {
    expect(getSuggestionIcon('paragraph')).toBe('list');
  });

  it('should return "language" for kanji type', () => {
    expect(getSuggestionIcon('kanji')).toBe('language');
  });

  it('should return "information-circle" for general type', () => {
    expect(getSuggestionIcon('general')).toBe('information-circle');
  });

  it('should return string values for all types', () => {
    const types: Array<'sentence' | 'paragraph' | 'kanji' | 'general'> = [
      'sentence',
      'paragraph',
      'kanji',
      'general',
    ];

    types.forEach(type => {
      const icon = getSuggestionIcon(type);
      expect(typeof icon).toBe('string');
      expect(icon.length).toBeGreaterThan(0);
    });
  });
});
