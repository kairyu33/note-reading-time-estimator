/**
 * Unit tests for textAnalysis.ts
 *
 * Tests text analysis functionality including character counting,
 * kanji ratio calculation, sentence/paragraph detection, and difficulty scoring.
 */

import { analyzeText, getDifficultyRating } from '../textAnalysis';

describe('analyzeText', () => {
  describe('Empty and null input handling', () => {
    it('should handle empty string', () => {
      const result = analyzeText('');
      expect(result.totalCharacters).toBe(0);
      expect(result.charactersNoSpaces).toBe(0);
      expect(result.paragraphCount).toBe(0);
      expect(result.sentenceCount).toBe(0);
      expect(result.kanjiRatio).toBe(0);
      expect(result.averageSentenceLength).toBe(0);
      expect(result.difficultyScore).toBe(0);
    });

    it('should handle string with only whitespace', () => {
      const result = analyzeText('   \n\n  \t  ');
      expect(result.totalCharacters).toBe(0);
      expect(result.charactersNoSpaces).toBe(0);
      expect(result.paragraphCount).toBe(0);
    });

    it('should handle string with only spaces', () => {
      const result = analyzeText('     ');
      expect(result.charactersNoSpaces).toBe(0);
      expect(result.totalCharacters).toBe(0);
    });
  });

  describe('Character counting', () => {
    it('should count total characters including spaces', () => {
      const text = 'これはテストです。';
      const result = analyzeText(text);
      expect(result.totalCharacters).toBe(9); // これはテストです。
    });

    it('should count characters excluding spaces', () => {
      const text = 'これは テスト です。';
      const result = analyzeText(text);
      expect(result.totalCharacters).toBe(11); // includes spaces
      expect(result.charactersNoSpaces).toBe(9); // excludes spaces
    });

    it('should handle mixed full-width and half-width characters', () => {
      const text = 'Hello世界123全角';
      const result = analyzeText(text);
      expect(result.totalCharacters).toBe(12); // Hello=5, 世界=2, 123=3, 全角=2
      expect(result.charactersNoSpaces).toBe(12);
    });

    it('should handle text with newlines', () => {
      const text = 'これは\nテストです。';
      const result = analyzeText(text);
      expect(result.charactersNoSpaces).toBe(9); // "これはテストです。" without newline
    });

    it('should handle text with tabs', () => {
      const text = 'これは\tテストです。';
      const result = analyzeText(text);
      // Tabs are whitespace and should be excluded
      expect(result.charactersNoSpaces).toBe(9); // "これはテストです。"
    });
  });

  describe('Kanji ratio calculation', () => {
    it('should calculate zero kanji ratio for hiragana-only text', () => {
      const text = 'これはテストです。';
      const result = analyzeText(text);
      expect(result.kanjiRatio).toBe(0);
    });

    it('should calculate correct kanji ratio for mixed text', () => {
      const text = '日本語のテスト文章です。'; // Contains: 日本語文章 = 5 kanji, 12 total chars
      const result = analyzeText(text);
      // Actual character count: 日本語のテスト文章です。= 12 chars, kanji: 日本語文章 = 5
      expect(result.kanjiRatio).toBeCloseTo(5 / 12, 2);
    });

    it('should calculate 100% kanji ratio for kanji-only text', () => {
      const text = '漢字文章'; // 4 kanji
      const result = analyzeText(text);
      expect(result.kanjiRatio).toBe(1);
    });

    it('should handle katakana in kanji ratio', () => {
      const text = 'カタカナテスト'; // No kanji
      const result = analyzeText(text);
      expect(result.kanjiRatio).toBe(0);
    });

    it('should correctly identify CJK kanji', () => {
      const text = '中国語日本語韓国語'; // All kanji
      const result = analyzeText(text);
      expect(result.kanjiRatio).toBe(1);
    });

    it('should handle text with numbers and kanji', () => {
      const text = '123日本456'; // 2 kanji, 8 total
      const result = analyzeText(text);
      expect(result.kanjiRatio).toBeCloseTo(2 / 8, 2);
    });
  });

  describe('Sentence counting', () => {
    it('should count sentences ending with 。', () => {
      const text = 'これは文です。これも文です。';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(2);
    });

    it('should count sentences ending with ！', () => {
      const text = 'すごい！素晴らしい！';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(2);
    });

    it('should count sentences ending with ？', () => {
      const text = 'これは何？それは何？';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(2);
    });

    it('should count mixed sentence endings', () => {
      const text = 'これは文です。すごい！本当ですか？';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(3);
    });

    it('should return 1 for text without sentence endings', () => {
      const text = 'これは文です';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(1);
    });

    it('should handle consecutive sentence endings', () => {
      const text = 'え！？本当ですか。。。';
      const result = analyzeText(text);
      expect(result.sentenceCount).toBe(5); // ！？。。。
    });
  });

  describe('Paragraph counting', () => {
    it('should count single paragraph', () => {
      const text = 'これは一つの段落です。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(1);
    });

    it('should count multiple paragraphs separated by double newlines', () => {
      const text = '段落1です。\n\n段落2です。\n\n段落3です。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(3);
    });

    it('should ignore single newlines', () => {
      const text = '段落1です。\n段落1の続きです。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(1);
    });

    it('should handle paragraphs with whitespace', () => {
      const text = '段落1です。\n  \n段落2です。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(2);
    });

    it('should filter out empty paragraphs', () => {
      const text = '段落1です。\n\n\n\n段落2です。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(2);
    });

    it('should return 1 for text without paragraph breaks', () => {
      const text = 'これは一行の文章です。';
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(1);
    });
  });

  describe('Average sentence length calculation', () => {
    it('should calculate average sentence length correctly', () => {
      const text = '短い。やや長い文章です。'; // "短い。やや長い文章です。" = 12 chars / 2 sentences = 6
      const result = analyzeText(text);
      expect(result.averageSentenceLength).toBe(6);
    });

    it('should round average sentence length', () => {
      const text = '文1。文2です。文3ですね。'; // 15 chars / 3 sentences = 5
      const result = analyzeText(text);
      expect(result.averageSentenceLength).toBe(5);
    });

    it('should exclude spaces from sentence length calculation', () => {
      const text = 'これは 文 です。'; // "これは文です。" = 7 chars without spaces
      const result = analyzeText(text);
      expect(result.averageSentenceLength).toBe(7);
    });

    it('should return 0 for text with no sentences', () => {
      const text = '';
      const result = analyzeText(text);
      expect(result.averageSentenceLength).toBe(0);
    });
  });

  describe('Difficulty score calculation', () => {
    it('should give low difficulty for easy text (low kanji, short sentences)', () => {
      const text = 'これはテストです。簡単な文です。';
      const result = analyzeText(text);
      expect(result.difficultyScore).toBeLessThan(40);
    });

    it('should give medium difficulty for balanced text', () => {
      const text = '日本語の文章を分析します。適切な漢字と文の長さです。';
      const result = analyzeText(text);
      expect(result.difficultyScore).toBeGreaterThanOrEqual(30);
      expect(result.difficultyScore).toBeLessThanOrEqual(70);
    });

    it('should give high difficulty for complex text (high kanji, long sentences)', () => {
      const text = '機械学習における深層学習技術の発展により自然言語処理分野は飛躍的な進歩を遂げた。';
      const result = analyzeText(text);
      expect(result.difficultyScore).toBeGreaterThan(50);
    });

    it('should cap difficulty score at 100', () => {
      // Extremely difficult text: all kanji, very long sentence
      const text = '機械学習深層学習技術発展自然言語処理分野飛躍的進歩達成革新的手法開発継続的研究努力成果顕著改善実現可能性拡大。';
      const result = analyzeText(text);
      expect(result.difficultyScore).toBeLessThanOrEqual(100);
      expect(result.difficultyScore).toBeGreaterThan(80);
    });

    it('should handle hiragana-only text', () => {
      const text = 'これはひらがなだけのぶんしょうです。よみやすいですね。';
      const result = analyzeText(text);
      expect(result.difficultyScore).toBeGreaterThan(0);
      expect(result.difficultyScore).toBeLessThan(30);
    });
  });

  describe('Edge cases and boundary values', () => {
    it('should handle very long text', () => {
      const longText = 'これは文です。'.repeat(1000);
      const result = analyzeText(longText);
      expect(result.sentenceCount).toBe(1000);
      expect(result.totalCharacters).toBeGreaterThan(5000);
    });

    it('should handle single character', () => {
      const result = analyzeText('a');
      expect(result.totalCharacters).toBe(1);
      expect(result.charactersNoSpaces).toBe(1);
    });

    it('should handle text with only punctuation', () => {
      const result = analyzeText('。！？');
      expect(result.sentenceCount).toBe(3);
      expect(result.charactersNoSpaces).toBe(3);
    });

    it('should handle special Unicode characters', () => {
      const text = '😀🎉日本語テスト';
      const result = analyzeText(text);
      expect(result.totalCharacters).toBeGreaterThan(0);
    });

    it('should handle mixed language text', () => {
      const text = 'Hello世界。This is テスト文章です。';
      const result = analyzeText(text);
      expect(result.totalCharacters).toBeGreaterThan(0);
      expect(result.sentenceCount).toBe(2);
    });
  });

  describe('Real-world sample texts', () => {
    it('should analyze simple blog post correctly', () => {
      const text = `今日はいい天気ですね。公園に行きました。

犬を見ました。かわいかったです。

また行きたいです。`;
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(3);
      expect(result.sentenceCount).toBe(5);
      expect(result.kanjiRatio).toBeGreaterThan(0);
      expect(result.kanjiRatio).toBeLessThan(0.3);
    });

    it('should analyze technical article correctly', () => {
      const text = `機械学習の基礎について説明します。機械学習とは、データからパターンを学習する技術です。

深層学習は機械学習の一種です。ニューラルネットワークを使用します。`;
      const result = analyzeText(text);
      expect(result.paragraphCount).toBe(2);
      expect(result.kanjiRatio).toBeGreaterThan(0.3);
      expect(result.difficultyScore).toBeGreaterThan(40);
    });
  });
});

describe('getDifficultyRating', () => {
  it('should return "易しい" for easy difficulty (0-33)', () => {
    expect(getDifficultyRating(0)).toBe('易しい');
    expect(getDifficultyRating(20)).toBe('易しい');
    expect(getDifficultyRating(33)).toBe('易しい');
  });

  it('should return "普通" for medium difficulty (34-66)', () => {
    expect(getDifficultyRating(34)).toBe('普通');
    expect(getDifficultyRating(50)).toBe('普通');
    expect(getDifficultyRating(66)).toBe('普通');
  });

  it('should return "難しい" for difficult text (67-100)', () => {
    expect(getDifficultyRating(67)).toBe('難しい');
    expect(getDifficultyRating(80)).toBe('難しい');
    expect(getDifficultyRating(100)).toBe('難しい');
  });

  it('should handle boundary values correctly', () => {
    expect(getDifficultyRating(33)).toBe('易しい');
    expect(getDifficultyRating(34)).toBe('普通');
    expect(getDifficultyRating(66)).toBe('普通');
    expect(getDifficultyRating(67)).toBe('難しい');
  });

  it('should handle negative values', () => {
    expect(getDifficultyRating(-10)).toBe('易しい');
  });

  it('should handle values over 100', () => {
    expect(getDifficultyRating(150)).toBe('難しい');
  });
});
