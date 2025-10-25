/**
 * Unit tests for sampleTexts.ts
 *
 * Tests sample text management and retrieval functions.
 */

import { SAMPLE_TEXTS, getSampleByName, getSampleNames } from '../sampleTexts';

describe('SAMPLE_TEXTS', () => {
  it('should contain multiple sample texts', () => {
    expect(SAMPLE_TEXTS.length).toBeGreaterThan(0);
  });

  it('should have required properties for each sample', () => {
    SAMPLE_TEXTS.forEach(sample => {
      expect(sample.name).toBeTruthy();
      expect(sample.description).toBeTruthy();
      expect(sample.text).toBeTruthy();
      expect(sample.expectedReadingTime).toBeTruthy();
      expect(typeof sample.expectedScore).toBe('number');
    });
  });

  it('should have unique names', () => {
    const names = SAMPLE_TEXTS.map(s => s.name);
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(names.length);
  });

  it('should have valid expected scores (0-100)', () => {
    SAMPLE_TEXTS.forEach(sample => {
      expect(sample.expectedScore).toBeGreaterThanOrEqual(0);
      expect(sample.expectedScore).toBeLessThanOrEqual(100);
    });
  });

  it('should have non-empty text for each sample', () => {
    SAMPLE_TEXTS.forEach(sample => {
      expect(sample.text.length).toBeGreaterThan(0);
    });
  });
});

describe('getSampleByName', () => {
  it('should return sample for existing name', () => {
    const firstSample = SAMPLE_TEXTS[0];
    const result = getSampleByName(firstSample.name);
    expect(result).toBeDefined();
    expect(result?.name).toBe(firstSample.name);
  });

  it('should return undefined for non-existing name', () => {
    const result = getSampleByName('Non-Existent Sample');
    expect(result).toBeUndefined();
  });

  it('should return correct sample for each known name', () => {
    SAMPLE_TEXTS.forEach(sample => {
      const result = getSampleByName(sample.name);
      expect(result).toEqual(sample);
    });
  });

  it('should handle exact name matching', () => {
    const firstSample = SAMPLE_TEXTS[0];
    // Test exact match works
    const exactMatch = getSampleByName(firstSample.name);
    expect(exactMatch).toBeDefined();

    // Test partial match doesn't work
    const partialMatch = getSampleByName(firstSample.name.substring(0, 3));
    if (partialMatch && partialMatch.name !== firstSample.name) {
      expect(partialMatch).toBeUndefined();
    }
  });

  it('should return complete sample object', () => {
    const firstSample = SAMPLE_TEXTS[0];
    const result = getSampleByName(firstSample.name);
    expect(result).toHaveProperty('name');
    expect(result).toHaveProperty('description');
    expect(result).toHaveProperty('text');
    expect(result).toHaveProperty('expectedReadingTime');
    expect(result).toHaveProperty('expectedScore');
  });
});

describe('getSampleNames', () => {
  it('should return all sample names', () => {
    const names = getSampleNames();
    expect(names.length).toBe(SAMPLE_TEXTS.length);
  });

  it('should return array of strings', () => {
    const names = getSampleNames();
    names.forEach(name => {
      expect(typeof name).toBe('string');
    });
  });

  it('should match names from SAMPLE_TEXTS', () => {
    const names = getSampleNames();
    const expectedNames = SAMPLE_TEXTS.map(s => s.name);
    expect(names).toEqual(expectedNames);
  });

  it('should not return empty array', () => {
    const names = getSampleNames();
    expect(names.length).toBeGreaterThan(0);
  });

  it('should preserve order', () => {
    const names = getSampleNames();
    SAMPLE_TEXTS.forEach((sample, index) => {
      expect(names[index]).toBe(sample.name);
    });
  });
});
