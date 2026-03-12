const {
  getDateRange,
  toSafeNumber,
  getTodayRange,
  calculateDropOff,
} = require('../analyticsHelpers');

describe('analyticsHelpers', () => {
  describe('getDateRange', () => {
    it('returns parsed dates when both start and end are provided', () => {
      const { start, end } = getDateRange('2025-01-01', '2025-01-31', 7);
      expect(start).toEqual(new Date('2025-01-01'));
      expect(end).toEqual(new Date('2025-01-31'));
    });

    it('falls back to defaultDays when start is missing', () => {
      const before = Date.now();
      const { start, end } = getDateRange(undefined, undefined, 7);
      const after = Date.now();

      // end should be ~now
      expect(end.getTime()).toBeGreaterThanOrEqual(before);
      expect(end.getTime()).toBeLessThanOrEqual(after);

      // start should be ~7 days before now
      const expectedStart = before - 7 * 24 * 60 * 60 * 1000;
      expect(start.getTime()).toBeGreaterThanOrEqual(expectedStart - 1000);
      expect(start.getTime()).toBeLessThanOrEqual(expectedStart + 1000);
    });

    it('uses end date when provided but start is missing', () => {
      const { end } = getDateRange(undefined, '2025-06-15', 30);
      expect(end).toEqual(new Date('2025-06-15'));
    });
  });

  describe('toSafeNumber', () => {
    it('returns 0 for null', () => {
      expect(toSafeNumber(null)).toBe(0);
    });

    it('returns 0 for undefined', () => {
      expect(toSafeNumber(undefined)).toBe(0);
    });

    it('parses a numeric string', () => {
      expect(toSafeNumber('123.45')).toBe(123.45);
    });

    it('converts a BigInt to number', () => {
      expect(toSafeNumber(BigInt(42))).toBe(42);
    });

    it('returns the number itself for plain numbers', () => {
      expect(toSafeNumber(99)).toBe(99);
    });
  });

  describe('getTodayRange', () => {
    it('returns today at midnight and tomorrow at midnight', () => {
      const { today, tomorrow } = getTodayRange();
      expect(today.getHours()).toBe(0);
      expect(today.getMinutes()).toBe(0);
      expect(today.getSeconds()).toBe(0);

      const expectedTomorrow = new Date(today);
      expectedTomorrow.setDate(expectedTomorrow.getDate() + 1);
      expect(tomorrow).toEqual(expectedTomorrow);
    });

    it('tomorrow is exactly 1 day after today', () => {
      const { today, tomorrow } = getTodayRange();
      const diff = tomorrow.getTime() - today.getTime();
      expect(diff).toBe(24 * 60 * 60 * 1000);
    });
  });

  describe('calculateDropOff', () => {
    it('calculates correct drop-off percentage', () => {
      expect(calculateDropOff(60, 100)).toBe(40);
    });

    it('returns 0% when current equals previous', () => {
      expect(calculateDropOff(100, 100)).toBe(0);
    });

    it('returns null when previous is 0', () => {
      expect(calculateDropOff(50, 0)).toBeNull();
    });

    it('returns 100% when current is 0', () => {
      expect(calculateDropOff(0, 100)).toBe(100);
    });

    it('rounds to the nearest integer', () => {
      // (100 - 67) / 100 = 33%
      expect(calculateDropOff(67, 100)).toBe(33);
    });
  });
});
