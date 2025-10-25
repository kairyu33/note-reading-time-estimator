/**
 * Main Analysis Screen (Optimized for Mobile)
 *
 * Primary interface for text input and results display
 *
 * Performance optimizations:
 * - Async text analysis to prevent UI blocking
 * - Progress indicators for long operations
 * - Keyboard handling optimized
 * - Memory-efficient text processing
 * - React.memo for child components
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { ThemedView } from '../../components/ThemedView';
import { ThemedText } from '../../components/ThemedText';
import { ResultCard } from '../../components/ResultCard';
import { SuggestionList } from '../../components/SuggestionList';
import { ProgressIndicator } from '../../components/ProgressIndicator';
import { useTextAnalysis } from '../../hooks/useTextAnalysis';
import { useClipboard } from '../../hooks/useClipboard';
import { useAnalysisHistory } from '../../hooks/useAnalysisHistory';
import { analytics } from '../../utils/analytics';

// Sample texts for testing
const SAMPLE_TEXTS = [
  {
    name: '短いサンプル',
    type: 'short' as const,
    text: 'これは短いテストテキストです。note記事の読了時間を予測します。簡単な文章なので、すぐに読めます。',
  },
  {
    name: '中程度のサンプル',
    type: 'medium' as const,
    text: `近年、コンテンツマーケティングの重要性が増しています。特にnoteのようなプラットフォームでは、読者の時間を意識した記事作成が求められています。

適切な文字数と読みやすさのバランスを取ることで、完読率を大幅に向上させることができます。一般的に、3〜5分で読める記事が最も読まれやすいとされています。

文章の構成も重要です。段落を適切に分け、一文を短くすることで、読者のストレスを減らせます。`,
  },
  {
    name: '難しいサンプル',
    type: 'difficult' as const,
    text: `機械学習における深層学習技術の発展により、自然言語処理分野は飛躍的な進歩を遂げた。特に、Transformerアーキテクチャの登場以降、BERT、GPT等の大規模言語モデルが次々と開発され、従来の手法では困難であった複雑な言語理解タスクの解決が可能となった。

これらの技術革新は、検索エンジンの精度向上、機械翻訳の品質改善、対話システムの自然性向上等、多岐にわたる実用的応用をもたらしている。しかしながら、計算資源の膨大な消費、学習データの偏りに起因するバイアスの問題、説明可能性の欠如等、解決すべき課題も山積している。`,
  },
];

export default function HomeScreen() {
  const [inputText, setInputText] = useState('');

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Custom hooks for optimization
  const { result, isAnalyzing, progress, error, analyze, clear } = useTextAnalysis();
  const { copy, paste } = useClipboard();
  const { addToHistory } = useAnalysisHistory();

  // Track page view on mount
  useEffect(() => {
    analytics.trackPageView();
  }, []);

  // Memoized color values to prevent recalculation
  const colors = useMemo(() => ({
    inputBg: isDark ? '#2d2d2d' : '#ffffff',
    inputBorder: isDark ? '#404040' : '#dee2e6',
    inputText: isDark ? '#ffffff' : '#000000',
    placeholder: isDark ? '#999999' : '#6c757d',
    button: '#007aff',
    sampleButtonBg: isDark ? '#404040' : '#e9ecef',
  }), [isDark]);

  /**
   * Handles text analysis with haptic feedback
   */
  const handleAnalyze = useCallback(async () => {
    if (!inputText.trim()) {
      Alert.alert('エラー', 'テキストを入力してください');
      return;
    }

    // Trigger haptic feedback
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Track analysis start
    analytics.trackAnalysisStart();

    try {
      // Perform async analysis
      const analysisResult = await analyze(inputText);

      // Add to history on success
      if (analysisResult) {
        await addToHistory(inputText, analysisResult);

        // Track analysis completion with metrics
        analytics.trackAnalysisComplete({
          characterCount: analysisResult.textAnalysis.charactersNoSpaces,
          difficultyScore: analysisResult.textAnalysis.difficultyScore,
          readingTimeSeconds: analysisResult.readingTime.totalSeconds,
        });
      }

      // Success haptic
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      // Track error
      analytics.trackError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [inputText, analyze, addToHistory]);

  /**
   * Loads sample text with haptic feedback
   */
  const loadSample = useCallback(async (sampleText: string, sampleType: 'short' | 'medium' | 'difficult') => {
    setInputText(sampleText);
    clear();

    // Track sample text usage
    analytics.trackSampleTextUsed(sampleType);

    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      await Haptics.selectionAsync();
    }
  }, [clear]);

  /**
   * Clears input with haptic feedback
   */
  const clearInput = useCallback(async () => {
    setInputText('');
    clear();

    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      await Haptics.selectionAsync();
    }
  }, [clear]);

  /**
   * Pastes text from clipboard
   */
  const handlePaste = useCallback(async () => {
    const text = await paste();
    if (text) {
      setInputText(text);
      clear();
    }
  }, [paste, clear]);

  /**
   * Copies result to clipboard
   */
  const handleCopyResult = useCallback(async () => {
    if (!result) return;

    const resultText = `
📊 note読了時間予想 - 分析結果

⏱️ 読了時間: ${result.readingTime.minutes}分${result.readingTime.seconds}秒
📈 読みやすさスコア: ${result.readability.overallScore}/100

📝 統計情報:
- 文字数: ${result.textAnalysis.charactersNoSpaces.toLocaleString()}
- 段落数: ${result.textAnalysis.paragraphCount}
- 文数: ${result.textAnalysis.sentenceCount}
- 漢字比率: ${Math.round(result.textAnalysis.kanjiRatio * 100)}%
- 平均文長: ${result.textAnalysis.averageSentenceLength}文字
- 難易度: ${result.textAnalysis.difficultyScore}
    `.trim();

    const success = await copy(resultText);
    if (success) {
      Alert.alert('成功', '結果をクリップボードにコピーしました');
    }
  }, [result, copy]);

  // Memoized button disabled state
  const isAnalyzeDisabled = useMemo(() =>
    !inputText.trim() || isAnalyzing,
    [inputText, isAnalyzing]
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoid}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ThemedView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <ThemedText style={styles.title}>note読了時間予想</ThemedText>
            <ThemedText style={styles.subtitle}>
              記事の読みやすさを分析して、読了時間を予測します
            </ThemedText>
          </View>

          {/* Sample Buttons */}
          <View style={styles.sampleButtons}>
            <ThemedText style={styles.sampleLabel}>サンプルテキスト:</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {SAMPLE_TEXTS.map((sample, index) => (
                <Pressable
                  key={index}
                  style={({ pressed }) => [
                    styles.sampleButton,
                    { backgroundColor: colors.sampleButtonBg },
                    pressed && styles.sampleButtonPressed,
                  ]}
                  onPress={() => loadSample(sample.text, sample.type)}
                >
                  <ThemedText style={styles.sampleButtonText}>{sample.name}</ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Text Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputHeader}>
              <ThemedText style={styles.inputLabel}>テキストを入力</ThemedText>
              <View style={styles.inputActions}>
                {inputText.length > 0 && (
                  <TouchableOpacity onPress={clearInput} style={styles.actionButton}>
                    <ThemedText style={styles.actionButtonText}>クリア</ThemedText>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handlePaste} style={styles.actionButton}>
                  <ThemedText style={styles.actionButtonText}>貼り付け</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.inputBorder,
                  color: colors.inputText,
                },
              ]}
              multiline
              numberOfLines={10}
              placeholder="ここにnote記事のテキストを貼り付けてください..."
              placeholderTextColor={colors.placeholder}
              value={inputText}
              onChangeText={setInputText}
              textAlignVertical="top"
              scrollEnabled={false}
            />
            <ThemedText style={styles.charCount}>
              {inputText.length.toLocaleString()} 文字
            </ThemedText>
          </View>

          {/* Analyze Button */}
          <Pressable
            style={({ pressed }) => [
              styles.analyzeButton,
              { backgroundColor: colors.button },
              isAnalyzeDisabled && styles.analyzeButtonDisabled,
              pressed && !isAnalyzeDisabled && styles.analyzeButtonPressed,
            ]}
            onPress={handleAnalyze}
            disabled={isAnalyzeDisabled}
          >
            <ThemedText style={styles.analyzeButtonText}>
              {isAnalyzing ? '分析中...' : '分析する'}
            </ThemedText>
          </Pressable>

          {/* Progress Indicator */}
          {isAnalyzing && (
            <ProgressIndicator
              progress={progress}
              message="テキストを分析しています..."
            />
          )}

          {/* Error Display */}
          {error && (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            </View>
          )}

          {/* Results */}
          {result && !isAnalyzing && (
            <>
              <View style={styles.resultHeader}>
                <ThemedText style={styles.resultTitle}>分析結果</ThemedText>
                <TouchableOpacity onPress={handleCopyResult}>
                  <ThemedText style={styles.copyButton}>📋 コピー</ThemedText>
                </TouchableOpacity>
              </View>
              <ResultCard result={result} />
              <SuggestionList suggestions={result.suggestions} />
            </>
          )}

          {/* Footer Info */}
          {!result && !isAnalyzing && (
            <View style={styles.footer}>
              <ThemedText style={styles.footerText}>
                読了時間を最適化することで、完読率が最大2倍に向上します
              </ThemedText>
            </View>
          )}
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  sampleButtons: {
    marginBottom: 20,
  },
  sampleLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 8,
  },
  sampleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  sampleButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  sampleButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 8,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#007aff',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 200,
    maxHeight: 400,
  },
  charCount: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 8,
    textAlign: 'right',
  },
  analyzeButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  analyzeButtonDisabled: {
    opacity: 0.5,
  },
  analyzeButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  analyzeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  copyButton: {
    fontSize: 14,
    color: '#007aff',
  },
  errorContainer: {
    padding: 16,
    backgroundColor: '#fee',
    borderRadius: 12,
    marginBottom: 20,
  },
  errorText: {
    color: '#c00',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },
});
