# Testing Guide

## Quick Start

```bash
# Run all tests
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests with verbose output
npm run test:verbose
```

## Test Structure

```
utils/
├── __tests__/
│   ├── textAnalysis.test.ts     # 48 tests - Character counting, kanji ratio, difficulty
│   ├── readingTime.test.ts      # 59 tests - Reading speed, time calculation, formatting
│   ├── readability.test.ts      # 56 tests - Scoring, rating, component weights
│   ├── suggestions.test.ts      # 45 tests - Suggestion generation, prioritization
│   ├── sampleTexts.test.ts      # 15 tests - Sample text management
│   └── integration.test.ts      # 48 tests - End-to-end workflows
```

## Coverage Summary

| File | Statements | Branches | Functions | Lines |
|------|-----------|----------|-----------|-------|
| **Overall** | 86.28% | 81.95% | 83.33% | 86.03% |
| textAnalysis.ts | 100% | 90% | 100% | 100% |
| readingTime.ts | 100% | 100% | 100% | 100% |
| readability.ts | 97.87% | 96.66% | 100% | 97.87% |
| suggestions.ts | 100% | 100% | 100% | 100% |
| sampleTexts.ts | 100% | 100% | 100% | 100% |
| ReadingConfig.ts | 100% | 100% | 100% | 100% |

## Test Categories

### Unit Tests (223 tests)
- `textAnalysis.test.ts` - Text parsing and analysis
- `readingTime.test.ts` - Time calculations and formatting
- `readability.test.ts` - Readability scoring algorithms
- `suggestions.test.ts` - Suggestion generation logic
- `sampleTexts.test.ts` - Sample text utilities

### Integration Tests (48 tests)
- `integration.test.ts` - Complete analysis workflows

## What's Tested

### Text Analysis ✓
- Character counting (with/without spaces)
- Kanji ratio calculation
- Sentence and paragraph detection
- Difficulty score calculation
- Edge cases (empty, very long, Unicode)

### Reading Time ✓
- Speed selection based on difficulty
- Time calculation with break times
- Formatting for display
- Completion rate estimation
- Boundary values and edge cases

### Readability ✓
- Sentence length scoring
- Paragraph structure scoring
- Kanji balance scoring
- Weighted overall score
- Rating categorization

### Suggestions ✓
- Sentence length suggestions
- Paragraph structure suggestions
- Kanji balance suggestions
- General article suggestions
- Severity prioritization

### Integration ✓
- Complete analysis pipeline
- Data flow between modules
- Real-world text scenarios
- Performance benchmarks

## Coverage Reports

After running tests with coverage, find reports at:
- **HTML Report:** `coverage/index.html` (open in browser)
- **LCOV Report:** `coverage/lcov.info`
- **JSON Summary:** `coverage/coverage-summary.json`
- **Console Output:** Displayed after test run

## Writing Tests

### Test File Template

```typescript
/**
 * Unit tests for yourModule.ts
 *
 * Description of what this module does
 */

import { yourFunction } from '../yourModule';

describe('yourFunction', () => {
  describe('Feature category', () => {
    it('should behave correctly in normal case', () => {
      const result = yourFunction('input');
      expect(result).toBe('expected');
    });

    it('should handle edge case', () => {
      const result = yourFunction('');
      expect(result).toBeDefined();
    });
  });
});
```

### Best Practices

1. **Use descriptive names**
   ```typescript
   it('should return 0 for empty string')  // Good
   it('test empty')                        // Bad
   ```

2. **Group related tests**
   ```typescript
   describe('Character counting', () => {
     it('should count total characters including spaces')
     it('should count characters excluding spaces')
   })
   ```

3. **Test edge cases**
   - Empty inputs
   - Zero values
   - Negative values
   - Very large values
   - Boundary values

4. **Use AAA pattern**
   ```typescript
   it('should calculate average', () => {
     // Arrange
     const text = 'sample text';

     // Act
     const result = analyzeText(text);

     // Assert
     expect(result.average).toBe(expected);
   });
   ```

## Common Test Commands

```bash
# Run specific test file
npm test -- textAnalysis.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="should handle empty"

# Update snapshots (if using snapshot testing)
npm test -- -u

# Run tests with no coverage
npm test -- --no-coverage

# Run tests and generate HTML coverage report
npm run test:coverage && open coverage/index.html
```

## Debugging Tests

### VS Code Debugging
1. Set breakpoint in test file
2. Open test file
3. Press F5 or use Debug menu
4. Select "Jest" configuration

### Console Debugging
```typescript
it('should debug something', () => {
  const result = someFunction('input');
  console.log('Result:', result);  // Add logging
  expect(result).toBeDefined();
});
```

### Focused Tests
```typescript
// Run only this test
it.only('should test this specific case', () => {
  // ...
});

// Skip this test
it.skip('should test later', () => {
  // ...
});
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - uses: codecov/codecov-action@v2
        with:
          files: ./coverage/lcov.info
```

## Troubleshooting

### Tests Failing Locally
1. Clear Jest cache: `npx jest --clearCache`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Check Node version: `node --version` (should be 18+)

### Coverage Not Generated
1. Ensure running: `npm run test:coverage`
2. Check jest.config.js has `collectCoverage: true`
3. Verify coverage directory exists

### Tests Hanging
1. Check for async operations without awaiting
2. Look for open connections not closed
3. Add timeout: `jest.setTimeout(10000)`

### Type Errors
1. Ensure `@types/jest` is installed
2. Check tsconfig.json includes test files
3. Verify jest.config.js uses ts-jest

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [TypeScript Jest Setup](https://jestjs.io/docs/getting-started#using-typescript)
- [Coverage Thresholds](https://jestjs.io/docs/configuration#coveragethreshold-object)

## Test Metrics

- **Total Tests:** 271
- **Test Suites:** 6
- **Pass Rate:** 100%
- **Average Test Duration:** ~27ms
- **Total Test Time:** ~7.4 seconds
- **Coverage:** 86.28%

## Goals

- ✓ Minimum 80% code coverage achieved
- ✓ All core modules fully tested
- ✓ Integration tests for workflows
- ✓ Edge cases covered
- ✓ Performance validated
- ✓ Real-world scenarios tested

## Next Steps

1. Run tests locally: `npm test`
2. Review coverage report: `npm run test:coverage`
3. Add tests for new features
4. Maintain coverage above 80%
5. Consider adding E2E tests for UI components
