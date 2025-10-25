# Developer Guide - Mobile Optimizations

## Quick Start

### Running the Optimized App

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Key Hooks for Mobile Optimization

### 1. useTextAnalysis Hook

**Purpose:** Performs async text analysis without blocking UI

**Usage:**
```typescript
import { useTextAnalysis } from '../../hooks/useTextAnalysis';

function MyComponent() {
  const { result, isAnalyzing, progress, error, analyze, clear } = useTextAnalysis();

  const handleAnalyze = async () => {
    await analyze(inputText);
  };

  return (
    <>
      {isAnalyzing && <ProgressIndicator progress={progress} />}
      {result && <ResultCard result={result} />}
    </>
  );
}
```

**Features:**
- Async processing (no UI blocking)
- Progress tracking (0-100%)
- Error handling
- Abort capability

### 2. useClipboard Hook

**Purpose:** Clipboard operations with haptic feedback

**Usage:**
```typescript
import { useClipboard } from '../../hooks/useClipboard';

function MyComponent() {
  const { copy, paste } = useClipboard();

  const handleCopy = async () => {
    const success = await copy('Text to copy');
    if (success) {
      Alert.alert('Copied!');
    }
  };

  const handlePaste = async () => {
    const text = await paste();
    if (text) {
      setInputText(text);
    }
  };
}
```

**Features:**
- Haptic feedback on success/failure
- Platform-aware (iOS/Android)
- Error handling

### 3. useAnalysisHistory Hook

**Purpose:** Persistent storage of analysis results

**Usage:**
```typescript
import { useAnalysisHistory } from '../../hooks/useAnalysisHistory';

function MyComponent() {
  const { history, addToHistory, removeFromHistory, clearHistory } = useAnalysisHistory();

  const saveAnalysis = async () => {
    await addToHistory(inputText, analysisResult);
  };

  return (
    <FlatList
      data={history}
      renderItem={({ item }) => <HistoryItem item={item} />}
      keyExtractor={(item) => item.id}
    />
  );
}
```

**Features:**
- AsyncStorage persistence
- Max 20 items
- Automatic cleanup
- Fast retrieval

## Performance Best Practices

### 1. Component Memoization

Always wrap performance-critical components with `React.memo`:

```typescript
export const MyComponent = React.memo(function MyComponent({ data }) {
  // Memoize expensive calculations
  const processedData = useMemo(() => {
    return expensiveCalculation(data);
  }, [data]);

  // Memoize callbacks
  const handleClick = useCallback(() => {
    doSomething(data);
  }, [data]);

  return <View>{/* ... */}</View>;
});
```

### 2. Animation Performance

Use `useNativeDriver: true` when possible:

```typescript
// Good - runs on native thread
Animated.timing(value, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // ✅ Opacity, transform supported
}).start();

// Avoid if possible - runs on JS thread
Animated.timing(value, {
  toValue: 100,
  duration: 300,
  useNativeDriver: false, // ⚠️ Required for width, height, etc.
}).start();
```

### 3. Avoid Inline Functions

```typescript
// Bad - creates new function on every render
<TouchableOpacity onPress={() => handlePress(item)}>

// Good - memoized callback
const handleItemPress = useCallback(() => {
  handlePress(item);
}, [item]);

<TouchableOpacity onPress={handleItemPress}>
```

### 4. Keyboard Handling

Always wrap screens with `KeyboardAvoidingView`:

```typescript
<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
>
  <ScrollView keyboardShouldPersistTaps="handled">
    {/* Your content */}
  </ScrollView>
</KeyboardAvoidingView>
```

## Testing Performance

### 1. Monitor Frame Rate

Enable the performance monitor in development:
- iOS: Shake device → Toggle Performance Monitor
- Android: Shake device → Show Perf Monitor

**Target:** Consistent 60fps during all interactions

### 2. Check Memory Usage

Use React DevTools Profiler:
```bash
# Enable profiling in development
expo start --dev-client
```

### 3. Test on Real Devices

Always test on actual devices, not just simulators:
- Simulators are faster than real devices
- Haptic feedback doesn't work in simulators
- Network conditions differ

## Common Issues & Solutions

### Issue 1: UI Freezes During Analysis

**Solution:** Use async processing
```typescript
// Before (blocking)
const result = analyzeText(longText);

// After (non-blocking)
const { analyze } = useTextAnalysis();
await analyze(longText);
```

### Issue 2: Keyboard Overlaps Input

**Solution:** Add proper KeyboardAvoidingView
```typescript
<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={90}
>
```

### Issue 3: Component Re-renders Too Often

**Solution:** Use React.memo and memoization
```typescript
const MyComponent = React.memo(function MyComponent({ data }) {
  const processed = useMemo(() => process(data), [data]);
  return <View>{processed}</View>;
});
```

### Issue 4: Animations Are Janky

**Solution:** Use native driver where possible
```typescript
Animated.timing(value, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // ✅
}).start();
```

## Architecture Decisions

### Why Hooks Over Classes?

1. **Better Performance:** Hooks allow fine-grained memoization
2. **Simpler Code:** Less boilerplate than class components
3. **Easier Testing:** Pure functions are easier to test
4. **Code Reuse:** Custom hooks enable logic sharing

### Why AsyncStorage Over Redux?

For this app:
1. **Simplicity:** Only storing history, not complex state
2. **Performance:** No store overhead
3. **Offline-First:** All data stored locally
4. **Size:** Smaller bundle size

### Why Expo Over Plain React Native?

1. **Faster Development:** Built-in modules (Clipboard, Haptics)
2. **Better DX:** Hot reload, easier debugging
3. **Cross-Platform:** Easy iOS/Android/Web support
4. **Updates:** OTA updates without app store review

## File Structure

```
note-reading-time-estimator/
├── app/
│   └── (tabs)/
│       └── index.tsx          # Main screen (optimized)
├── components/
│   ├── ProgressIndicator.tsx  # Progress display
│   ├── ResultCard.tsx         # Memoized result display
│   └── ScoreReaction.tsx      # Animated reactions
├── hooks/
│   ├── useTextAnalysis.ts     # Async analysis
│   ├── useClipboard.ts        # Clipboard operations
│   └── useAnalysisHistory.ts  # Persistent storage
├── utils/
│   ├── textAnalysis.ts        # Text processing
│   ├── readingTime.ts         # Time calculations
│   └── readability.ts         # Score calculations
└── types/
    └── analysis.ts            # TypeScript types
```

## Performance Checklist

Before committing code, ensure:

- [ ] Components use React.memo where appropriate
- [ ] Expensive calculations use useMemo
- [ ] Callbacks use useCallback
- [ ] Animations use native driver when possible
- [ ] No inline functions in render
- [ ] KeyboardAvoidingView implemented
- [ ] Loading states shown for async operations
- [ ] Error handling implemented
- [ ] Haptic feedback for important actions
- [ ] Tested on real device (iOS and Android)
- [ ] No console warnings
- [ ] Frame rate is 60fps during interactions

## Debugging Tips

### Enable Performance Overlay

```typescript
// In app/_layout.tsx
import { enableScreens } from 'react-native-screens';
enableScreens();

if (__DEV__) {
  const perfLogger = require('react-native/Libraries/Performance/Systrace');
  perfLogger.installReactHook();
}
```

### Profile Component Renders

```typescript
import { Profiler } from 'react';

<Profiler
  id="ResultCard"
  onRender={(id, phase, actualDuration) => {
    console.log(`${id} (${phase}) took ${actualDuration}ms`);
  }}
>
  <ResultCard result={result} />
</Profiler>
```

### Check Memory Leaks

```typescript
useEffect(() => {
  // Setup
  const subscription = someObservable.subscribe();

  // Cleanup - ALWAYS DO THIS
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

## Resources

- [React Native Performance](https://reactnative.dev/docs/performance)
- [Expo Performance](https://docs.expo.dev/guides/performance/)
- [React DevTools Profiler](https://react.dev/reference/react/Profiler)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Material Design](https://m3.material.io/)

## Next Steps

1. **Test on Physical Devices:** Install on real iOS and Android devices
2. **Profile Performance:** Use React DevTools to find bottlenecks
3. **User Testing:** Get feedback on perceived performance
4. **Iterate:** Continuously improve based on metrics and feedback

---

**Questions?** Check the [MOBILE_OPTIMIZATION_REPORT.md](./MOBILE_OPTIMIZATION_REPORT.md) for detailed performance metrics.
