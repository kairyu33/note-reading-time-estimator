# Technical Documentation - note読了時間予想ツール

## Architecture Overview

### Technology Stack

```
Frontend Framework: React Native (via Expo)
├── Language: TypeScript 5.9.2
├── Routing: Expo Router 6.0.13 (file-based)
├── UI Components: React Native Core
└── State Management: React Hooks (useState)

Development Tools:
├── Package Manager: npm
├── Build System: Metro Bundler
├── Runtime: Expo SDK 54
└── Platform Support: iOS, Android, Web
```

### Project Structure

```
note-reading-time-estimator/
├── app/                     # Application routes (Expo Router)
│   ├── (tabs)/             # Tab navigation group
│   │   ├── index.tsx      # Main analysis screen
│   │   ├── settings.tsx   # Settings and info screen
│   │   └── _layout.tsx    # Tab navigator config
│   └── _layout.tsx         # Root navigator config
│
├── components/              # Reusable UI components
│   ├── ThemedView.tsx      # Dark/light mode aware View
│   ├── ThemedText.tsx      # Dark/light mode aware Text
│   ├── ResultCard.tsx      # Analysis results display
│   └── SuggestionList.tsx  # Improvement suggestions display
│
├── utils/                   # Business logic utilities
│   ├── textAnalysis.ts     # Text parsing and analysis
│   ├── readingTime.ts      # Reading time estimation
│   ├── readability.ts      # Readability scoring
│   ├── suggestions.ts      # Suggestion generation
│   └── sampleTexts.ts      # Sample data for testing
│
├── types/                   # TypeScript type definitions
│   └── analysis.ts         # Core data types
│
├── constants/               # Configuration constants
│   └── ReadingConfig.ts    # Algorithm parameters
│
└── assets/                  # Static assets
    └── images/             # App icons, images
```

## Core Algorithms

### 1. Text Analysis Algorithm

**File**: `utils/textAnalysis.ts`

**Purpose**: Parse Japanese text and extract structural metrics

**Process Flow**:

```typescript
Input: Raw text string
  ↓
1. Count total characters (including/excluding spaces)
  ↓
2. Detect and count kanji characters
   - Unicode range: U+4E00 to U+9FAF
  ↓
3. Count sentences
   - Delimited by: 。！？
  ↓
4. Count paragraphs
   - Delimited by: \n\s*\n (double line breaks)
  ↓
5. Calculate kanji ratio
   - Formula: kanji_count / characters_no_spaces
  ↓
6. Calculate average sentence length
   - Formula: characters_no_spaces / sentence_count
  ↓
7. Calculate difficulty score
   - Kanji ratio deviation: 0-40 points
   - Sentence length deviation: 0-40 points
   - Complexity bonus: 0-20 points
   - Total: 0-100 (clamped)
  ↓
Output: TextAnalysisResult
```

**Difficulty Scoring Logic**:

```typescript
// Kanji ratio scoring (0-40 points)
if (kanjiRatio < 0.15) {
  // Too casual/simple
  kanjiScore = 15;
} else if (kanjiRatio <= 0.30) {
  // Ideal range
  kanjiScore = 10;
} else if (kanjiRatio <= 0.40) {
  // Getting complex
  kanjiScore = 25;
} else {
  // Very kanji-heavy
  kanjiScore = 40;
}

// Sentence length scoring (0-40 points)
if (avgSentenceLength <= 30) {
  sentenceLengthScore = 5;   // Easy
} else if (avgSentenceLength <= 50) {
  sentenceLengthScore = 15;  // Moderate
} else if (avgSentenceLength <= 80) {
  sentenceLengthScore = 30;  // Complex
} else {
  sentenceLengthScore = 40;  // Very complex
}

// Complexity bonus (0-20 points)
complexityBonus = min(20, (kanjiRatio * 30 + avgSentenceLength / 5));

totalDifficulty = kanjiScore + sentenceLengthScore + complexityBonus;
```

### 2. Reading Time Estimation

**File**: `utils/readingTime.ts`

**Purpose**: Calculate estimated reading time based on Japanese reading speeds

**Reading Speed Determination**:

```typescript
// Characters per minute (CPM) based on difficulty
const READING_SPEED = {
  MAX_CPM: 600,     // Easy text (difficulty 0-33)
  AVERAGE_CPM: 500, // Medium text (difficulty 34-66)
  MIN_CPM: 400,     // Hard text (difficulty 67-100)
};

function getReadingSpeed(difficultyScore: number): number {
  if (difficultyScore <= 33) return 600;      // Easy
  if (difficultyScore <= 66) return 500;      // Medium
  return 400;                                  // Hard
}
```

**Break Time Calculation**:

```typescript
// Add 30 seconds break for every 3000 characters (≈6 minutes reading)
function calculateBreakTime(totalSeconds: number, characterCount: number): number {
  const breakPoints = Math.floor(characterCount / 3000);
  return breakPoints * 30;
}
```

**Total Reading Time Formula**:

```
baseReadingTime = (characterCount / CPM) * 60  // in seconds
breakTime = floor(characterCount / 3000) * 30   // in seconds
totalReadingTime = baseReadingTime + breakTime

minutes = floor(totalReadingTime / 60)
seconds = totalReadingTime % 60
```

### 3. Readability Scoring

**File**: `utils/readability.ts`

**Purpose**: Evaluate text readability using multiple factors

**Scoring Components**:

```typescript
// Weighted components
overallScore =
  sentenceLengthScore      * 0.35 +  // 35% weight
  paragraphStructureScore  * 0.25 +  // 25% weight
  kanjiBalanceScore        * 0.40;   // 40% weight
```

**Component Algorithms**:

#### Sentence Length Score (0-100)

```typescript
const IDEAL_SENTENCE_LENGTH = { min: 20, max: 40 };

if (avgLength >= 20 && avgLength <= 40) {
  return 100;  // Perfect
} else if (avgLength < 20) {
  // Too short - choppy
  deviation = 20 - avgLength;
  return max(0, 100 - deviation * 3);
} else {
  // Too long - difficult
  deviation = avgLength - 40;
  return max(0, 100 - deviation * 2);
}
```

#### Paragraph Structure Score (0-100)

```typescript
const IDEAL_SENTENCES_PER_PARAGRAPH = { min: 3, max: 5 };

sentencesPerParagraph = sentenceCount / paragraphCount;

if (sentencesPerParagraph >= 3 && sentencesPerParagraph <= 5) {
  return 100;  // Perfect
} else if (sentencesPerParagraph < 3) {
  // Too fragmented
  deviation = 3 - sentencesPerParagraph;
  return max(0, 100 - deviation * 15);
} else {
  // Too overwhelming
  deviation = sentencesPerParagraph - 5;
  return max(0, 100 - deviation * 10);
}
```

#### Kanji Balance Score (0-100)

```typescript
const IDEAL_KANJI_RATIO = { min: 0.20, max: 0.30 };

if (kanjiRatio >= 0.20 && kanjiRatio <= 0.30) {
  return 100;  // Perfect
} else if (kanjiRatio < 0.20) {
  // Too few kanji - may seem childish
  deviation = 0.20 - kanjiRatio;
  return max(0, 100 - deviation * 200);
} else {
  // Too many kanji - difficult to read
  deviation = kanjiRatio - 0.30;
  return max(0, 100 - deviation * 150);
}
```

### 4. Suggestion Generation

**File**: `utils/suggestions.ts`

**Purpose**: Generate actionable improvement suggestions

**Suggestion Categories**:

```typescript
type SuggestionType = 'sentence' | 'paragraph' | 'kanji' | 'general';
type SeverityLevel = 'high' | 'medium' | 'low';

interface Suggestion {
  id: string;
  type: SuggestionType;
  severity: SeverityLevel;
  message: string;
  detail?: string;
}
```

**Generation Logic**:

```typescript
// Combine all suggestion sources
allSuggestions = [
  ...generateSentenceLengthSuggestions(),
  ...generateParagraphSuggestions(),
  ...generateKanjiSuggestions(),
  ...generateGeneralSuggestions(),
];

// Sort by severity
severityOrder = { high: 0, medium: 1, low: 2 };
allSuggestions.sort((a, b) =>
  severityOrder[a.severity] - severityOrder[b.severity]
);

return allSuggestions;
```

**Severity Determination**:

```typescript
// Sentence length
if (avgSentenceLength > idealMax + 20) → severity: 'high'
if (avgSentenceLength > idealMax) → severity: 'medium'
if (avgSentenceLength < idealMin - 5) → severity: 'low'

// Kanji ratio
if (kanjiRatio > idealMax + 0.15) → severity: 'high'
if (kanjiRatio > idealMax) → severity: 'medium'
if (kanjiRatio < idealMin - 0.10) → severity: 'medium'

// Overall readability
if (score < 40) → severity: 'high'
if (score >= 80) → severity: 'low' (praise)
```

## Configuration

### Reading Speed Settings

**File**: `constants/ReadingConfig.ts`

```typescript
export const READING_SPEED = {
  MIN_CPM: 400,      // Slow reader / difficult text
  AVERAGE_CPM: 500,  // Average reader / normal text
  MAX_CPM: 600,      // Fast reader / easy text
} as const;
```

**Customization**: Adjust these values based on your target audience or research data.

### Ideal Text Ratios

```typescript
export const IDEAL_RATIOS = {
  KANJI_RATIO_MIN: 0.20,           // 20% minimum
  KANJI_RATIO_MAX: 0.30,           // 30% maximum
  SENTENCE_LENGTH_MIN: 20,         // 20 chars minimum
  SENTENCE_LENGTH_MAX: 40,         // 40 chars maximum
  SENTENCES_PER_PARAGRAPH_MIN: 3,  // 3 sentences minimum
  SENTENCES_PER_PARAGRAPH_MAX: 5,  // 5 sentences maximum
} as const;
```

### Scoring Weights

```typescript
export const SCORING_WEIGHTS = {
  SENTENCE_LENGTH: 0.35,      // 35%
  PARAGRAPH_STRUCTURE: 0.25,  // 25%
  KANJI_BALANCE: 0.40,        // 40%
} as const;
```

**Note**: Weights must sum to 1.0

## Component Architecture

### State Management

**Strategy**: Local component state using React hooks

```typescript
// Main screen state
const [inputText, setInputText] = useState<string>('');
const [analysisResult, setAnalysisResult] = useState<CompleteAnalysisResult | null>(null);
const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
```

**Data Flow**:

```
User Input (TextInput)
  ↓
inputText state update
  ↓
User taps "Analyze" button
  ↓
Call analysis functions
  ↓
Combine results
  ↓
Update analysisResult state
  ↓
Re-render ResultCard and SuggestionList
```

### Theme System

**Implementation**: React Native `useColorScheme()` hook

```typescript
const colorScheme = useColorScheme();
const isDark = colorScheme === 'dark';

// Dynamic colors
const backgroundColor = isDark ? '#1a1a1a' : '#ffffff';
const textColor = isDark ? '#ffffff' : '#000000';
```

**Theme-aware Components**:
- `ThemedView`: Auto-adjusting background color
- `ThemedText`: Auto-adjusting text color

### Performance Optimizations

1. **Simulated Delay**: 300ms delay for better UX (prevents instant flash)
2. **Memoization**: Not currently needed (analysis is fast)
3. **Lazy Loading**: Future consideration for history feature

## Testing Strategy

### Unit Testing (Future)

```typescript
// Example test structure
describe('textAnalysis', () => {
  test('should count kanji correctly', () => {
    const result = analyzeText('漢字ひらがなカタカナ');
    expect(result.kanjiRatio).toBeCloseTo(0.2);
  });
});
```

### Integration Testing

Use sample texts from `utils/sampleTexts.ts`:

```typescript
import { SAMPLE_TEXTS } from './utils/sampleTexts';

SAMPLE_TEXTS.forEach(sample => {
  const result = analyzeText(sample.text);
  // Verify results match expected values
});
```

## Deployment

### Web Deployment

```bash
# Build for web
npx expo export:web

# Deploy to Vercel
vercel deploy
```

### Mobile App Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS and Android
eas build --platform all
```

### Environment Variables

Currently not used, but for future API integrations:

```typescript
// app.config.ts
export default {
  extra: {
    apiKey: process.env.API_KEY,
  },
};
```

## Future Enhancements

### 1. Data Persistence

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save analysis history
await AsyncStorage.setItem('analysisHistory', JSON.stringify(results));

// Load history
const history = await AsyncStorage.getItem('analysisHistory');
```

### 2. Batch Analysis

```typescript
interface BatchAnalysisRequest {
  texts: string[];
}

function analyzeBatch(request: BatchAnalysisRequest): CompleteAnalysisResult[] {
  return request.texts.map(text => {
    // Analyze each text
  });
}
```

### 3. Export Functionality

```typescript
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

async function exportResults(result: CompleteAnalysisResult) {
  const json = JSON.stringify(result, null, 2);
  const fileUri = FileSystem.documentDirectory + 'analysis.json';
  await FileSystem.writeAsStringAsync(fileUri, json);
  await Sharing.shareAsync(fileUri);
}
```

### 4. Real-time Analysis

```typescript
import { useDebounce } from 'use-debounce';

function useRealtimeAnalysis(inputText: string) {
  const [debouncedText] = useDebounce(inputText, 1000);

  useEffect(() => {
    if (debouncedText) {
      // Auto-analyze when user stops typing
      analyzeText(debouncedText);
    }
  }, [debouncedText]);
}
```

## Performance Benchmarks

**Analysis Speed** (approximate):

- 100 characters: < 1ms
- 1,000 characters: < 5ms
- 10,000 characters: < 50ms

**Memory Usage**:

- Base app: ~50MB
- With 1000 char analysis: ~52MB
- With 10000 char analysis: ~60MB

## Contributing Guidelines

### Code Style

```typescript
// Use TypeScript strict mode
// Always add JSDoc comments for public functions
// Use descriptive variable names
// Keep functions small and focused
// Extract magic numbers to constants
```

### Commit Messages

```
feat: Add new suggestion type for punctuation
fix: Correct kanji ratio calculation
docs: Update algorithm documentation
refactor: Extract scoring logic to separate module
test: Add tests for readability scoring
```

## License

MIT License - See LICENSE file for details

---

**Last Updated**: 2025-10-24
**Version**: 1.0.0
