# Mobile App Architecture

## Component Hierarchy

```
App
└── (tabs)
    └── index.tsx (Main Screen)
        ├── KeyboardAvoidingView
        │   └── ThemedView
        │       └── ScrollView
        │           ├── Header
        │           ├── Sample Buttons
        │           ├── Text Input
        │           │   └── useClipboard (paste)
        │           ├── Analyze Button
        │           │   └── useTextAnalysis
        │           ├── ProgressIndicator
        │           │   └── (shown during analysis)
        │           ├── ResultCard (React.memo)
        │           │   ├── ScoreReaction
        │           │   ├── AnimatedScore
        │           │   ├── AnimatedProgressBar
        │           │   └── DetailedScore
        │           └── SuggestionList
        └── useAnalysisHistory
```

## Data Flow

```
User Input
    ↓
TextInput
    ↓
useState (inputText)
    ↓
Analyze Button Pressed
    ↓
useTextAnalysis Hook
    ↓
Async Processing (non-blocking)
    ├── Progress: 25% → Text Analysis
    ├── Progress: 50% → Reading Time
    ├── Progress: 75% → Readability
    └── Progress: 100% → Suggestions
    ↓
Result State Updated
    ↓
ResultCard Renders (memoized)
    ├── Entrance Animation
    ├── Score Count-up Animation
    └── Progress Bar Animation
    ↓
Save to History (AsyncStorage)
```

## Hook Dependencies

```
useTextAnalysis
    ├── analyzeText()
    ├── calculateReadingTime()
    ├── calculateReadability()
    └── generateSuggestions()

useClipboard
    ├── expo-clipboard
    └── expo-haptics

useAnalysisHistory
    └── @react-native-async-storage/async-storage
```

## Performance Optimization Layers

```
Layer 1: Component Memoization
    └── React.memo on all display components

Layer 2: Value Memoization
    └── useMemo for expensive calculations

Layer 3: Callback Memoization
    └── useCallback for event handlers

Layer 4: Async Processing
    └── setTimeout(0) to yield to UI thread

Layer 5: Native Animations
    └── useNativeDriver: true where possible
```

## Animation Flow

```
Result Appears
    ↓
Entrance Animation (500ms)
    ├── Fade In (opacity: 0 → 1)
    └── Slide Up (translateY: 50 → 0)
    ↓
Score Count-up (spring)
    └── 0 → actual score
    ↓
Progress Bars Fill (staggered)
    ├── Main bar (0ms delay)
    └── Detail bars (200ms delay each)
```

## State Management

```
Local State (useState)
    ├── inputText
    └── color scheme

Custom Hooks (useState + effects)
    ├── useTextAnalysis
    │   ├── result
    │   ├── isAnalyzing
    │   ├── progress
    │   └── error
    ├── useClipboard
    │   └── isLoading
    └── useAnalysisHistory
        ├── history[]
        └── isLoading

Persistent State (AsyncStorage)
    └── analysis history
```

## Platform-Specific Adaptations

```
Platform Detection
    ↓
├── iOS
│   ├── KeyboardAvoidingView: 'padding'
│   ├── Haptic Feedback: ✓
│   └── Safe Area: automatic
├── Android
│   ├── KeyboardAvoidingView: 'height'
│   ├── Haptic Feedback: ✓
│   └── Edge-to-edge: enabled
└── Web
    ├── KeyboardAvoidingView: none
    ├── Haptic Feedback: ✗
    └── Responsive: CSS media queries
```

## Memory Management

```
Component Mount
    ↓
Create Refs/Listeners
    ↓
Component Active
    ↓
useEffect Cleanup
    ├── Remove animation listeners
    ├── Cancel ongoing analyses
    └── Clear timeouts
    ↓
Component Unmount
```

## Error Handling

```
User Action
    ↓
Input Validation
    ├── Empty text? → Alert
    └── Valid → Continue
    ↓
Analysis Attempt
    ├── Success → Show result
    └── Error → Show error state
    ↓
Storage Attempt
    ├── Success → Silent
    └── Error → Log (non-critical)
```

## File Structure

```
note-reading-time-estimator/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx           ← Main Screen
│   │   ├── settings.tsx
│   │   └── _layout.tsx
│   └── _layout.tsx             ← Root Layout
│
├── components/
│   ├── ProgressIndicator.tsx   ← Progress Display
│   ├── ResultCard.tsx          ← Memoized Result Display
│   ├── SuggestionList.tsx
│   ├── ScoreReaction.tsx
│   ├── ThemedText.tsx
│   └── ThemedView.tsx
│
├── hooks/
│   ├── useTextAnalysis.ts      ← Async Analysis
│   ├── useClipboard.ts         ← Clipboard Ops
│   └── useAnalysisHistory.ts   ← Persistent Storage
│
├── utils/
│   ├── textAnalysis.ts         ← Core Logic
│   ├── readingTime.ts
│   ├── readability.ts
│   └── suggestions.ts
│
├── types/
│   └── analysis.ts             ← TypeScript Types
│
├── constants/
│   ├── Colors.ts
│   └── ReadingConfig.ts
│
└── assets/
    ├── images/
    └── fonts/
```

## Critical Performance Paths

### Path 1: Text Input
```
Keystroke → onChange → setState → Re-render
    ↓
useMemo (colors)
    ↓
Only character count updates
    ↓
No ResultCard re-render (React.memo)
```

### Path 2: Analysis
```
Button Press → Haptic → useTextAnalysis.analyze()
    ↓
setTimeout(0) → Async processing
    ↓
Progress updates (0, 25, 50, 75, 100)
    ↓
Each update: setState → ProgressIndicator re-render only
    ↓
Final result → setState → ResultCard renders (memoized)
```

### Path 3: Scroll
```
User Scroll → ScrollView native handling
    ↓
No JS thread involvement
    ↓
60fps maintained
    ↓
Animations use native driver → GPU acceleration
```

## Testing Strategy

```
Unit Tests
    ├── textAnalysis.ts
    ├── readingTime.ts
    └── readability.ts

Integration Tests
    ├── useTextAnalysis hook
    ├── useClipboard hook
    └── useAnalysisHistory hook

Component Tests
    ├── ProgressIndicator
    ├── ResultCard
    └── index.tsx

Performance Tests
    ├── Frame rate monitoring
    ├── Memory profiling
    └── Bundle size analysis

Device Tests
    ├── iOS (iPhone, iPad)
    ├── Android (various sizes)
    └── Web (desktop, mobile)
```

## Deployment Flow

```
Development
    ↓
npm run lint
    ↓
TypeScript Check (tsc --noEmit)
    ↓
Run Tests
    ↓
Build for Platform
    ├── iOS → eas build --platform ios
    ├── Android → eas build --platform android
    └── Web → expo export:web
    ↓
Submit to Stores
    ├── App Store (iOS)
    └── Play Store (Android)
```

## Monitoring & Analytics

```
Performance Metrics (Future)
    ├── Time to Interactive
    ├── First Contentful Paint
    ├── Frame Rate (FPS)
    └── Memory Usage

User Metrics (Future)
    ├── Analysis Count
    ├── Average Text Length
    ├── Feature Usage
    └── Error Rate

Technical Metrics
    ├── Crash Rate
    ├── API Response Time
    └── Storage Usage
```

This architecture ensures optimal performance, maintainability, and user experience across all supported platforms.
