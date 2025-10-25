/**
 * Suggestion generation utilities
 *
 * Generates actionable improvement suggestions based on text analysis results.
 */

import { Suggestion } from '../types/analysis';
import { IDEAL_RATIOS } from '../constants/ReadingConfig';

/**
 * Generates suggestions for sentence length issues
 *
 * @param averageSentenceLength - Average characters per sentence
 * @param sentenceCount - Total number of sentences
 * @returns Array of suggestions
 */
function generateSentenceLengthSuggestions(
  averageSentenceLength: number,
  sentenceCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const { SENTENCE_LENGTH_MIN, SENTENCE_LENGTH_MAX } = IDEAL_RATIOS;

  if (averageSentenceLength > SENTENCE_LENGTH_MAX + 20) {
    suggestions.push({
      id: 'sentence-too-long-high',
      type: 'sentence',
      severity: 'high',
      message: `文が長すぎます（平均${averageSentenceLength}文字）`,
      detail: `1文を${SENTENCE_LENGTH_MAX}文字以内に抑えることで、読者の理解度が向上します。長い文は2〜3文に分割することを検討してください。`,
    });
  } else if (averageSentenceLength > SENTENCE_LENGTH_MAX) {
    suggestions.push({
      id: 'sentence-too-long-medium',
      type: 'sentence',
      severity: 'medium',
      message: `文がやや長めです（平均${averageSentenceLength}文字）`,
      detail: `理想的な文の長さは${SENTENCE_LENGTH_MIN}〜${SENTENCE_LENGTH_MAX}文字です。複雑な文は分割を検討してください。`,
    });
  } else if (averageSentenceLength < SENTENCE_LENGTH_MIN - 5) {
    suggestions.push({
      id: 'sentence-too-short',
      type: 'sentence',
      severity: 'low',
      message: `文が短すぎます（平均${averageSentenceLength}文字）`,
      detail: '短い文が連続すると、リズムが悪く感じられることがあります。関連する短文をつなげることを検討してください。',
    });
  }

  return suggestions;
}

/**
 * Generates suggestions for paragraph structure issues
 *
 * @param paragraphCount - Number of paragraphs
 * @param sentenceCount - Number of sentences
 * @returns Array of suggestions
 */
function generateParagraphSuggestions(
  paragraphCount: number,
  sentenceCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  if (paragraphCount === 0 || sentenceCount === 0) {
    return suggestions;
  }

  const sentencesPerParagraph = sentenceCount / paragraphCount;
  const { SENTENCES_PER_PARAGRAPH_MIN, SENTENCES_PER_PARAGRAPH_MAX } = IDEAL_RATIOS;

  if (sentencesPerParagraph > SENTENCES_PER_PARAGRAPH_MAX + 3) {
    suggestions.push({
      id: 'paragraph-too-long-high',
      type: 'paragraph',
      severity: 'high',
      message: `段落が長すぎます（平均${Math.round(sentencesPerParagraph)}文/段落）`,
      detail: `1段落は${SENTENCES_PER_PARAGRAPH_MIN}〜${SENTENCES_PER_PARAGRAPH_MAX}文が理想的です。長い段落は複数に分割すると、視覚的に読みやすくなります。`,
    });
  } else if (sentencesPerParagraph > SENTENCES_PER_PARAGRAPH_MAX) {
    suggestions.push({
      id: 'paragraph-too-long-medium',
      type: 'paragraph',
      severity: 'medium',
      message: `段落がやや長めです（平均${Math.round(sentencesPerParagraph)}文/段落）`,
      detail: '適切な位置で段落を分けることで、読者が内容を理解しやすくなります。',
    });
  } else if (sentencesPerParagraph < SENTENCES_PER_PARAGRAPH_MIN - 1) {
    suggestions.push({
      id: 'paragraph-too-short',
      type: 'paragraph',
      severity: 'low',
      message: `段落が短すぎます（平均${Math.round(sentencesPerParagraph)}文/段落）`,
      detail: '短い段落が多すぎると、内容が断片的に感じられることがあります。関連する段落をまとめることを検討してください。',
    });
  }

  return suggestions;
}

/**
 * Generates suggestions for kanji balance issues
 *
 * @param kanjiRatio - Ratio of kanji to total characters
 * @returns Array of suggestions
 */
function generateKanjiSuggestions(kanjiRatio: number): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const { KANJI_RATIO_MIN, KANJI_RATIO_MAX } = IDEAL_RATIOS;
  const kanjiPercentage = Math.round(kanjiRatio * 100);

  if (kanjiRatio > KANJI_RATIO_MAX + 0.15) {
    suggestions.push({
      id: 'kanji-too-many-high',
      type: 'kanji',
      severity: 'high',
      message: `漢字が多すぎます（${kanjiPercentage}%）`,
      detail: `理想的な漢字比率は${Math.round(KANJI_RATIO_MIN * 100)}〜${Math.round(KANJI_RATIO_MAX * 100)}%です。難しい漢字をひらがなに開くことで、読みやすさが大幅に向上します。`,
    });
  } else if (kanjiRatio > KANJI_RATIO_MAX) {
    suggestions.push({
      id: 'kanji-too-many-medium',
      type: 'kanji',
      severity: 'medium',
      message: `漢字がやや多めです（${kanjiPercentage}%）`,
      detail: '一部の漢字をひらがなに変えると、より親しみやすい文章になります。',
    });
  } else if (kanjiRatio < KANJI_RATIO_MIN - 0.10) {
    suggestions.push({
      id: 'kanji-too-few',
      type: 'kanji',
      severity: 'medium',
      message: `漢字が少なすぎます（${kanjiPercentage}%）`,
      detail: '適切な漢字の使用は、文章に重みと正確性を与えます。ひらがなが多すぎると、幼稚な印象を与える可能性があります。',
    });
  }

  return suggestions;
}

/**
 * Generates general suggestions based on overall analysis
 *
 * @param characterCount - Total character count
 * @param readabilityScore - Overall readability score
 * @returns Array of suggestions
 */
function generateGeneralSuggestions(
  characterCount: number,
  readabilityScore: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Character count suggestions
  if (characterCount > 10000) {
    suggestions.push({
      id: 'general-too-long',
      type: 'general',
      severity: 'medium',
      message: '記事が長すぎます',
      detail: '10,000文字を超える記事は完読率が大幅に低下します。内容を2〜3記事に分割することを検討してください。',
    });
  } else if (characterCount < 500) {
    suggestions.push({
      id: 'general-too-short',
      type: 'general',
      severity: 'low',
      message: '記事が短すぎます',
      detail: 'noteでは1,000〜3,000文字程度の記事が最も読まれやすい傾向にあります。',
    });
  }

  // Readability suggestions
  if (readabilityScore >= 80) {
    suggestions.push({
      id: 'general-excellent',
      type: 'general',
      severity: 'low',
      message: '素晴らしい！',
      detail: 'とても読みやすい文章です。このクオリティを維持してください。',
    });
  } else if (readabilityScore < 40) {
    suggestions.push({
      id: 'general-needs-improvement',
      type: 'general',
      severity: 'high',
      message: '全体的な改善が必要です',
      detail: '文の長さ、段落構成、漢字バランスを見直すことで、読みやすさが大きく向上します。',
    });
  }

  // Engagement optimization
  if (characterCount >= 1000 && characterCount <= 3000 && readabilityScore >= 60) {
    suggestions.push({
      id: 'general-optimal',
      type: 'general',
      severity: 'low',
      message: '完読率が高い記事です',
      detail: '文字数と読みやすさのバランスが良く、読者の完読率が高くなる可能性があります。',
    });
  }

  return suggestions;
}

/**
 * Generates comprehensive improvement suggestions based on text analysis
 *
 * @param averageSentenceLength - Average characters per sentence
 * @param paragraphCount - Number of paragraphs
 * @param sentenceCount - Number of sentences
 * @param kanjiRatio - Ratio of kanji to total characters
 * @param characterCount - Total character count
 * @param readabilityScore - Overall readability score
 * @returns Array of prioritized suggestions
 *
 * @example
 * ```typescript
 * const suggestions = generateSuggestions(55, 10, 30, 0.45, 2000, 45);
 * suggestions.forEach(s => console.log(s.message));
 * ```
 */
export function generateSuggestions(
  averageSentenceLength: number,
  paragraphCount: number,
  sentenceCount: number,
  kanjiRatio: number,
  characterCount: number,
  readabilityScore: number
): Suggestion[] {
  const allSuggestions: Suggestion[] = [
    ...generateSentenceLengthSuggestions(averageSentenceLength, sentenceCount),
    ...generateParagraphSuggestions(paragraphCount, sentenceCount),
    ...generateKanjiSuggestions(kanjiRatio),
    ...generateGeneralSuggestions(characterCount, readabilityScore),
  ];

  // Sort by severity (high -> medium -> low)
  const severityOrder = { high: 0, medium: 1, low: 2 };
  allSuggestions.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return allSuggestions;
}

/**
 * Gets color for severity level (for UI display)
 *
 * @param severity - Severity level
 * @returns Color string
 */
export function getSeverityColor(severity: Suggestion['severity']): string {
  const colorMap = {
    high: '#ef4444', // red
    medium: '#f59e0b', // amber
    low: '#3b82f6', // blue
  };

  return colorMap[severity];
}

/**
 * Gets icon name for suggestion type (for UI display)
 *
 * @param type - Suggestion type
 * @returns Icon name
 */
export function getSuggestionIcon(type: Suggestion['type']): string {
  const iconMap = {
    sentence: 'text',
    paragraph: 'list',
    kanji: 'language',
    general: 'information-circle',
  };

  return iconMap[type];
}
