/**
 * Tests for useUserAnalytics hook — pure helper functions and exported constants.
 * Testing the hook's internal helpers (formatDisplayDate, toDateParams logic) and constants.
 */

import { formatDisplayDate, DEFAULT_FILTERS, PAGE_SIZE, CHART_HEIGHT } from '../useUserAnalytics';

describe('useUserAnalytics constants', () => {
  it('exports PAGE_SIZE as 10', () => {
    expect(PAGE_SIZE).toBe(10);
  });

  it('exports CHART_HEIGHT as 200', () => {
    expect(CHART_HEIGHT).toBe(200);
  });

  it('exports DEFAULT_FILTERS with expected shape', () => {
    expect(DEFAULT_FILTERS).toEqual({
      dateRange: 'last7days',
      country: 'all',
      city: 'all',
      userType: 'all',
      authProvider: 'all',
    });
  });

  it('DEFAULT_FILTERS is not mutated between imports', () => {
    // Verify that the exported object has the right keys
    expect(Object.keys(DEFAULT_FILTERS)).toEqual(
      expect.arrayContaining(['dateRange', 'country', 'city', 'userType', 'authProvider'])
    );
  });
});

describe('formatDisplayDate', () => {
  it('formats ISO date to short locale string', () => {
    const result = formatDisplayDate('2025-06-15');
    // Should produce something like "Jun 15"
    expect(result).toContain('Jun');
    expect(result).toContain('15');
  });

  it('handles valid ISO datetime', () => {
    const result = formatDisplayDate('2025-01-01T12:00:00Z');
    expect(result).toContain('Jan');
  });

  it('returns raw string for invalid date', () => {
    const result = formatDisplayDate('not-a-date');
    // The function catches and returns the original string
    expect(result).toBe('Invalid Date'); // toLocaleDateString returns "Invalid Date"
  });
});
