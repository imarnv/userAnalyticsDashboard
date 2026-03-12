jest.mock('../../models/analyticsModel', () => ({
  getOverviewData: jest.fn(),
  getFunnelData: jest.fn(),
  getUserAnalyticsData: jest.fn(),
  getRevenueTrendData: jest.fn(),
  getDetailedAnalyticsData: jest.fn(),
}));

jest.mock('../../utils/logger', () => ({
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

const analyticsService = require('../analyticsService');
const model = require('../../models/analyticsModel');
const cache = require('../../utils/cache');
const AppError = require('../../utils/AppError');

beforeEach(() => {
  cache.flush();
  jest.clearAllMocks();
});

describe('analyticsService', () => {
  describe('getOverview', () => {
    it('returns data from model on cache miss', async () => {
      const mockData = { visitors_today: 42 };
      model.getOverviewData.mockResolvedValue(mockData);

      const result = await analyticsService.getOverview();
      expect(result).toEqual(mockData);
      expect(model.getOverviewData).toHaveBeenCalledTimes(1);
    });

    it('returns cached data on subsequent calls', async () => {
      const mockData = { visitors_today: 42 };
      model.getOverviewData.mockResolvedValue(mockData);

      await analyticsService.getOverview();
      const result = await analyticsService.getOverview();

      expect(result).toEqual(mockData);
      expect(model.getOverviewData).toHaveBeenCalledTimes(1); // only first call
    });
  });

  describe('getFunnel', () => {
    it('validates date range and fetches data', async () => {
      const mockData = { funnel: [], overall_conversion: 0 };
      model.getFunnelData.mockResolvedValue(mockData);

      const result = await analyticsService.getFunnel('2025-01-01', '2025-01-15');
      expect(result).toEqual(mockData);
      expect(model.getFunnelData).toHaveBeenCalledWith('2025-01-01', '2025-01-15');
    });

    it('throws AppError 400 for inverted date range', async () => {
      await expect(
        analyticsService.getFunnel('2025-01-31', '2025-01-01')
      ).rejects.toThrow(AppError);
      await expect(
        analyticsService.getFunnel('2025-01-31', '2025-01-01')
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('throws AppError 400 for excessive date range', async () => {
      await expect(
        analyticsService.getFunnel('2020-01-01', '2025-01-01')
      ).rejects.toThrow(AppError);
    });

    it('throws AppError 400 for invalid date format', async () => {
      await expect(
        analyticsService.getFunnel('not-a-date', '2025-01-01')
      ).rejects.toThrow(AppError);
    });
  });

  describe('getUserAnalytics', () => {
    it('validates filters against whitelist', async () => {
      await expect(
        analyticsService.getUserAnalytics(undefined, undefined, { country: 'invalid_country' })
      ).rejects.toThrow(AppError);
      await expect(
        analyticsService.getUserAnalytics(undefined, undefined, { country: 'invalid_country' })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('accepts valid filter values', async () => {
      const mockData = { daily_stats: [] };
      model.getUserAnalyticsData.mockResolvedValue(mockData);

      const result = await analyticsService.getUserAnalytics(undefined, undefined, {
        country: 'us',
        userType: 'guest',
      });
      expect(result).toEqual(mockData);
    });
  });

  describe('getRevenueTrend', () => {
    it('clamps months to bounds', async () => {
      model.getRevenueTrendData.mockResolvedValue([]);

      await analyticsService.getRevenueTrend(100); // exceeds MAX_REVENUE_MONTHS (24)
      expect(model.getRevenueTrendData).toHaveBeenCalledWith(24);
    });

    it('defaults to DEFAULT_REVENUE_MONTHS for NaN', async () => {
      model.getRevenueTrendData.mockResolvedValue([]);

      await analyticsService.getRevenueTrend('abc');
      expect(model.getRevenueTrendData).toHaveBeenCalledWith(5);
    });

    it('defaults to DEFAULT_REVENUE_MONTHS for zero', async () => {
      model.getRevenueTrendData.mockResolvedValue([]);

      await analyticsService.getRevenueTrend(0);
      // parseInt(0) || DEFAULT = 0 || 5 = 5 (0 is falsy)
      expect(model.getRevenueTrendData).toHaveBeenCalledWith(5);
    });
  });

  describe('invalidateAnalyticsCache', () => {
    it('clears analytics prefixed cache keys', async () => {
      // Pre-fill cache
      const mockData = { visitors_today: 1 };
      model.getOverviewData.mockResolvedValue(mockData);
      await analyticsService.getOverview();

      analyticsService.invalidateAnalyticsCache();

      // Next call should hit the model again
      model.getOverviewData.mockResolvedValue({ visitors_today: 2 });
      const result = await analyticsService.getOverview();
      expect(result.visitors_today).toBe(2);
      expect(model.getOverviewData).toHaveBeenCalledTimes(2);
    });
  });
});
