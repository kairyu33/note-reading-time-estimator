/**
 * Integration tests for complete analysis workflow
 *
 * Tests the integration between all modules to ensure they work together correctly.
 */

import { analyzeText } from '../textAnalysis';
import { calculateReadingTime, formatReadingTime, estimateCompletionRate } from '../readingTime';
import { calculateReadability } from '../readability';
import { generateSuggestions } from '../suggestions';
import { SAMPLE_TEXTS } from '../sampleTexts';

describe('Complete Analysis Workflow Integration', () => {
  describe('End-to-end analysis pipeline', () => {
    it('should analyze simple text through complete pipeline', () => {
      const text = 'これは簡単なテストです。短い文章を使います。読みやすいはずです。';

      // Step 1: Analyze text
      const analysis = analyzeText(text);
      expect(analysis.totalCharacters).toBeGreaterThan(0);
      expect(analysis.sentenceCount).toBe(3);

      // Step 2: Calculate reading time
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );
      expect(readingTime.totalSeconds).toBeGreaterThan(0);

      // Step 3: Calculate readability
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      expect(readability.overallScore).toBeGreaterThan(0);

      // Step 4: Generate suggestions
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );
      expect(Array.isArray(suggestions)).toBe(true);
    });

    it('should produce consistent results across multiple runs', () => {
      const text = '日本語の文章を分析します。これはテストです。';

      const run1Analysis = analyzeText(text);
      const run2Analysis = analyzeText(text);

      expect(run1Analysis).toEqual(run2Analysis);

      const run1Reading = calculateReadingTime(
        run1Analysis.charactersNoSpaces,
        run1Analysis.difficultyScore
      );
      const run2Reading = calculateReadingTime(
        run2Analysis.charactersNoSpaces,
        run2Analysis.difficultyScore
      );

      expect(run1Reading).toEqual(run2Reading);
    });
  });

  describe('Sample text analysis', () => {
    SAMPLE_TEXTS.forEach(sample => {
      describe(`Sample: ${sample.name}`, () => {
        let analysis: ReturnType<typeof analyzeText>;
        let readingTime: ReturnType<typeof calculateReadingTime>;
        let readability: ReturnType<typeof calculateReadability>;
        let suggestions: ReturnType<typeof generateSuggestions>;

        beforeAll(() => {
          analysis = analyzeText(sample.text);
          readingTime = calculateReadingTime(
            analysis.charactersNoSpaces,
            analysis.difficultyScore
          );
          readability = calculateReadability(
            analysis.averageSentenceLength,
            analysis.paragraphCount,
            analysis.sentenceCount,
            analysis.kanjiRatio
          );
          suggestions = generateSuggestions(
            analysis.averageSentenceLength,
            analysis.paragraphCount,
            analysis.sentenceCount,
            analysis.kanjiRatio,
            analysis.charactersNoSpaces,
            readability.overallScore
          );
        });

        it('should analyze text successfully', () => {
          expect(analysis.totalCharacters).toBeGreaterThan(0);
          expect(analysis.charactersNoSpaces).toBeGreaterThan(0);
          expect(analysis.paragraphCount).toBeGreaterThan(0);
          expect(analysis.sentenceCount).toBeGreaterThan(0);
        });

        it('should calculate reading time', () => {
          expect(readingTime.totalSeconds).toBeGreaterThan(0);
          expect(readingTime.minutes).toBeGreaterThanOrEqual(0);
          expect(readingTime.seconds).toBeGreaterThanOrEqual(0);
          expect(readingTime.seconds).toBeLessThan(60);
        });

        it('should calculate readability score', () => {
          expect(readability.overallScore).toBeGreaterThanOrEqual(0);
          expect(readability.overallScore).toBeLessThanOrEqual(100);
          expect(['Excellent', 'Good', 'Fair', 'Needs Improvement', 'Poor']).toContain(
            readability.rating
          );
        });

        it('should generate actionable suggestions', () => {
          expect(Array.isArray(suggestions)).toBe(true);
          suggestions.forEach(suggestion => {
            expect(suggestion.id).toBeTruthy();
            expect(suggestion.type).toBeTruthy();
            expect(suggestion.severity).toBeTruthy();
            expect(suggestion.message).toBeTruthy();
          });
        });

        it('should match expected difficulty characteristics', () => {
          // Verify difficulty scoring aligns with sample characteristics
          if (sample.name.includes('簡単') || sample.name.includes('短くて')) {
            expect(analysis.difficultyScore).toBeLessThan(50);
          } else if (sample.name.includes('専門') || sample.name.includes('難')) {
            expect(analysis.difficultyScore).toBeGreaterThan(40);
          }
        });
      });
    });
  });

  describe('Data flow validation', () => {
    it('should pass correct character count between modules', () => {
      const text = 'これはテストです。'.repeat(10);
      const analysis = analyzeText(text);

      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );

      // Verify character count is used correctly
      expect(readingTime.totalSeconds).toBeGreaterThan(0);

      // Longer text should take more time
      const longerText = text.repeat(2);
      const longerAnalysis = analyzeText(longerText);
      const longerReading = calculateReadingTime(
        longerAnalysis.charactersNoSpaces,
        longerAnalysis.difficultyScore
      );

      expect(longerReading.totalSeconds).toBeGreaterThan(readingTime.totalSeconds);
    });

    it('should pass correct metrics to readability calculation', () => {
      const text = '文1です。文2です。\n\n文3です。文4です。';
      const analysis = analyzeText(text);

      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );

      expect(readability.overallScore).toBeGreaterThanOrEqual(0);
      expect(readability.overallScore).toBeLessThanOrEqual(100);
    });

    it('should pass correct metrics to suggestion generation', () => {
      const text = '非常に長い文章を書いて、読者にとって理解が困難になるような複雑な構造を持つ文を作成することで、システムが適切な改善提案を生成できるかどうかをテストします。';

      const analysis = analyzeText(text);
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );

      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      // Should suggest shortening sentences for this long sentence
      const sentenceSuggestion = suggestions.find(s => s.type === 'sentence');
      expect(sentenceSuggestion).toBeDefined();
    });
  });

  describe('Complete result object construction', () => {
    it('should construct complete analysis result with all components', () => {
      const text = SAMPLE_TEXTS[1].text; // Medium article

      const textAnalysis = analyzeText(text);
      const readingTime = calculateReadingTime(
        textAnalysis.charactersNoSpaces,
        textAnalysis.difficultyScore
      );
      const readability = calculateReadability(
        textAnalysis.averageSentenceLength,
        textAnalysis.paragraphCount,
        textAnalysis.sentenceCount,
        textAnalysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        textAnalysis.averageSentenceLength,
        textAnalysis.paragraphCount,
        textAnalysis.sentenceCount,
        textAnalysis.kanjiRatio,
        textAnalysis.charactersNoSpaces,
        readability.overallScore
      );

      // Construct complete result (simulating what UI would do)
      const completeResult = {
        textAnalysis,
        readingTime,
        readability,
        suggestions,
      };

      // Validate structure
      expect(completeResult.textAnalysis).toBeDefined();
      expect(completeResult.readingTime).toBeDefined();
      expect(completeResult.readability).toBeDefined();
      expect(completeResult.suggestions).toBeDefined();

      // Validate all required fields are present
      expect(completeResult.textAnalysis.totalCharacters).toBeDefined();
      expect(completeResult.readingTime.minutes).toBeDefined();
      expect(completeResult.readability.overallScore).toBeDefined();
      expect(Array.isArray(completeResult.suggestions)).toBe(true);
    });
  });

  describe('Formatting integration', () => {
    it('should format reading time correctly for display', () => {
      const text = SAMPLE_TEXTS[1].text;
      const analysis = analyzeText(text);
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );

      const formatted = formatReadingTime(readingTime);
      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
      expect(formatted).toMatch(/^(1分未満|約\d+分(\d+秒)?)$/);
    });

    it('should calculate completion rate based on reading time', () => {
      const text = SAMPLE_TEXTS[1].text;
      const analysis = analyzeText(text);
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );

      const completionRate = estimateCompletionRate(readingTime.totalSeconds);
      expect(completionRate).toBeGreaterThanOrEqual(0);
      expect(completionRate).toBeLessThanOrEqual(100);
    });
  });

  describe('Edge case handling across modules', () => {
    it('should handle empty text gracefully', () => {
      const analysis = analyzeText('');
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      expect(readingTime.minutes).toBe(0);
      expect(readability.overallScore).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(suggestions)).toBe(true);
    });

    it('should handle very long text', () => {
      const longText = 'これはテストです。'.repeat(1000);
      const analysis = analyzeText(longText);
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );

      expect(analysis.totalCharacters).toBeGreaterThan(5000);
      expect(readingTime.minutes).toBeGreaterThan(5);
      expect(readability.overallScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Realistic usage scenarios', () => {
    it('should analyze a typical blog post end-to-end', () => {
      const blogPost = `今日はプログラミングについて書きます。最近、新しい技術を学んでいます。

とても楽しいです。毎日少しずつ進歩しています。

みなさんも一緒に学びましょう。`;

      const analysis = analyzeText(blogPost);
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );
      const formattedTime = formatReadingTime(readingTime);
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      expect(analysis.paragraphCount).toBe(3);
      expect(formattedTime).toBeTruthy();
      expect(readability.rating).toBeTruthy();
      expect(suggestions.length).toBeGreaterThanOrEqual(0);
    });

    it('should provide helpful feedback for technical writing', () => {
      const technical = `機械学習における深層学習技術の発展により、自然言語処理分野は飛躍的な進歩を遂げました。

特に、Transformerアーキテクチャの登場以降、大規模言語モデルが次々と開発されています。`;

      const analysis = analyzeText(technical);
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      // Technical writing should have moderate to high difficulty
      expect(analysis.difficultyScore).toBeGreaterThan(40);

      // Should have suggestions for improvement
      expect(suggestions.length).toBeGreaterThan(0);
    });

    it('should recognize well-optimized content', () => {
      const optimized = SAMPLE_TEXTS.find(s => s.name === '完璧な記事（お手本）');
      if (!optimized) return;

      const analysis = analyzeText(optimized.text);
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      // Should have high readability
      expect(readability.overallScore).toBeGreaterThanOrEqual(70);

      // Should have minimal critical suggestions
      const criticalSuggestions = suggestions.filter(s => s.severity === 'high');
      expect(criticalSuggestions.length).toBeLessThanOrEqual(1);
    });
  });

  describe('Performance validation', () => {
    it('should complete full analysis within reasonable time', () => {
      const start = Date.now();

      const text = SAMPLE_TEXTS[1].text;
      const analysis = analyzeText(text);
      const readingTime = calculateReadingTime(
        analysis.charactersNoSpaces,
        analysis.difficultyScore
      );
      const readability = calculateReadability(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio
      );
      const suggestions = generateSuggestions(
        analysis.averageSentenceLength,
        analysis.paragraphCount,
        analysis.sentenceCount,
        analysis.kanjiRatio,
        analysis.charactersNoSpaces,
        readability.overallScore
      );

      const duration = Date.now() - start;

      // Should complete in under 100ms
      expect(duration).toBeLessThan(100);
      expect(suggestions).toBeDefined(); // Ensure all steps completed
    });

    it('should handle batch processing efficiently', () => {
      const start = Date.now();

      SAMPLE_TEXTS.forEach(sample => {
        const analysis = analyzeText(sample.text);
        calculateReadingTime(analysis.charactersNoSpaces, analysis.difficultyScore);
        calculateReadability(
          analysis.averageSentenceLength,
          analysis.paragraphCount,
          analysis.sentenceCount,
          analysis.kanjiRatio
        );
      });

      const duration = Date.now() - start;

      // Should process all samples in under 500ms
      expect(duration).toBeLessThan(500);
    });
  });
});
