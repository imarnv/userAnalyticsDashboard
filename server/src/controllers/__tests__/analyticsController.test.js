jest.mock('../../services/analyticsService', () => ({
  getOverview: jest.fn(),
  getFunnel: jest.fn(),
  getUserAnalytics: jest.fn(),
  getRevenueTrend: jest.fn(),
  getDetailedAnalytics: jest.fn(),
}));

jest.mock('../../utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

const controller = require('../analyticsController');
const service = require('../../services/analyticsService');

function mockReqResNext(overrides = {}) {
  const req = {
    query: {},
    user: { user_id: 1 },
    originalUrl: '/test',
    ...overrides,
  };
  // Simulate express-validator with no errors
  const { validationResult } = require('express-validator');
  const res = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return { req, res, next };
}

// Mock express-validator to always return empty errors by default
jest.mock('express-validator', () => ({
  validationResult: jest.fn(() => ({
    isEmpty: () => true,
    array: () => [],
  })),
}));

describe('analyticsController', () => {
  afterEach(() => jest.clearAllMocks());

  describe('getOverview', () => {
    it('returns success response with data', async () => {
      const data = { visitors_today: 100 };
      service.getOverview.mockResolvedValue(data);
      const { req, res, next } = mockReqResNext();

      await controller.getOverview(req, res, next);

      expect(res.json).toHaveBeenCalledWith({ success: true, data });
      expect(next).not.toHaveBeenCalled();
    });

    it('calls next with error on service failure', async () => {
      const error = new Error('DB down');
      service.getOverview.mockRejectedValue(error);
      const { req, res, next } = mockReqResNext();

      await controller.getOverview(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('getFunnel', () => {
    it('passes query params to service', async () => {
      const data = { funnel: [] };
      service.getFunnel.mockResolvedValue(data);
      const { req, res, next } = mockReqResNext({
        query: { startDate: '2025-01-01', endDate: '2025-01-31' },
      });

      await controller.getFunnel(req, res, next);

      expect(service.getFunnel).toHaveBeenCalledWith('2025-01-01', '2025-01-31');
      expect(res.json).toHaveBeenCalledWith({ success: true, data });
    });
  });

  describe('getUserAnalytics', () => {
    it('passes filter params to service', async () => {
      const data = { daily_stats: [] };
      service.getUserAnalytics.mockResolvedValue(data);
      const { req, res, next } = mockReqResNext({
        query: {
          startDate: '2025-01-01',
          endDate: '2025-01-15',
          country: 'us',
          city: 'sf',
          userType: 'guest',
          authProvider: 'email',
        },
      });

      await controller.getUserAnalytics(req, res, next);

      expect(service.getUserAnalytics).toHaveBeenCalledWith(
        '2025-01-01', '2025-01-15',
        { country: 'us', city: 'sf', userType: 'guest', authProvider: 'email' }
      );
    });
  });

  describe('getRevenueTrend', () => {
    it('passes months query param', async () => {
      service.getRevenueTrend.mockResolvedValue([]);
      const { req, res, next } = mockReqResNext({ query: { months: '6' } });

      await controller.getRevenueTrend(req, res, next);

      expect(service.getRevenueTrend).toHaveBeenCalledWith('6');
    });
  });

  describe('getDetailedAnalytics', () => {
    it('returns detailed data', async () => {
      const data = { signup_methods: [] };
      service.getDetailedAnalytics.mockResolvedValue(data);
      const { req, res, next } = mockReqResNext();

      await controller.getDetailedAnalytics(req, res, next);

      expect(res.json).toHaveBeenCalledWith({ success: true, data });
    });
  });
});
