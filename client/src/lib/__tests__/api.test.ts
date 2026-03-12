/**
 * Tests for api.ts — the API client layer.
 * Mocks axios to test retry logic, assertSuccess, and fallback behavior.
 */

import axios from 'axios';
import {
  fetchOverview,
  fetchFunnel,
  fetchUserAnalytics,
  fetchRevenueTrend,
  fetchUser,
  fetchDetailedAnalytics,
} from '../api';

// Mock axios
jest.mock('axios', () => {
  const instance = {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    __esModule: true,
    default: {
      create: jest.fn(() => instance),
      ...instance,
    },
    ...instance,
  };
});

// Get the mocked instance
const mockAxios = axios as jest.Mocked<typeof axios>;
const mockGet = (axios as any).get as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('fetchOverview', () => {
  it('returns data on successful response', async () => {
    const mockData = { visitors_today: 100, revenue_today: 500 };
    mockGet.mockResolvedValue({ data: { success: true, data: mockData } });

    const result = await fetchOverview();
    expect(result).toEqual(mockData);
    expect(mockGet).toHaveBeenCalledWith('/api/v1/analytics/overview');
  });

  it('throws when response has success: false', async () => {
    mockGet.mockResolvedValue({
      data: { success: false, error: 'Server error' },
    });

    await expect(fetchOverview()).rejects.toThrow('Server error');
  });

  it('throws when data is null', async () => {
    mockGet.mockResolvedValue({ data: { success: true, data: null } });

    await expect(fetchOverview()).rejects.toThrow('No data returned');
  });
});

describe('fetchFunnel', () => {
  it('passes date params', async () => {
    const mockData = { funnel: [], overall_conversion: 0 };
    mockGet.mockResolvedValue({ data: { success: true, data: mockData } });

    const result = await fetchFunnel('2025-01-01', '2025-01-31');
    expect(result).toEqual(mockData);
    expect(mockGet).toHaveBeenCalledWith('/api/v1/analytics/funnel', {
      params: { startDate: '2025-01-01', endDate: '2025-01-31' },
    });
  });

  it('works without date params', async () => {
    const mockData = { funnel: [], overall_conversion: 5 };
    mockGet.mockResolvedValue({ data: { success: true, data: mockData } });

    const result = await fetchFunnel();
    expect(result).toEqual(mockData);
  });
});

describe('fetchUserAnalytics', () => {
  it('passes date and filter params', async () => {
    const mockData = { daily_stats: [] };
    mockGet.mockResolvedValue({ data: { success: true, data: mockData } });

    await fetchUserAnalytics('2025-01-01', '2025-01-07', { country: 'us' });

    expect(mockGet).toHaveBeenCalledWith('/api/v1/analytics/users', {
      params: { startDate: '2025-01-01', endDate: '2025-01-07', country: 'us' },
    });
  });
});

describe('fetchRevenueTrend', () => {
  it('passes months param', async () => {
    mockGet.mockResolvedValue({ data: { success: true, data: [] } });

    await fetchRevenueTrend(6);

    expect(mockGet).toHaveBeenCalledWith('/api/v1/analytics/revenue-trend', {
      params: { months: 6 },
    });
  });

  it('defaults to 5 months', async () => {
    mockGet.mockResolvedValue({ data: { success: true, data: [] } });

    await fetchRevenueTrend();

    expect(mockGet).toHaveBeenCalledWith('/api/v1/analytics/revenue-trend', {
      params: { months: 5 },
    });
  });
});

describe('fetchDetailedAnalytics', () => {
  it('fetches detailed analytics data', async () => {
    const mockData = { signup_methods: [], reviews_submitted: 10 };
    mockGet.mockResolvedValue({ data: { success: true, data: mockData } });

    const result = await fetchDetailedAnalytics();
    expect(result).toEqual(mockData);
  });
});

describe('fetchUser', () => {
  it('returns user from authenticated endpoint', async () => {
    const mockUser = { user_id: 1, first_name: 'Alice', email: 'a@b.com' };
    mockGet.mockResolvedValue({ data: { success: true, data: mockUser } });

    const result = await fetchUser();
    expect(result).toEqual(mockUser);
  });

  it('falls back to demo user on 401', async () => {
    const authError = { response: { status: 401 } };
    const demoUser = { user_id: 1, first_name: 'Demo' };

    mockGet
      .mockRejectedValueOnce(authError) // first call fails
      .mockResolvedValueOnce({ data: { success: true, data: demoUser } }); // demo succeeds

    const result = await fetchUser();
    expect(result).toEqual({ ...demoUser, isDemo: true });
  });

  it('returns offline profile when both endpoints fail', async () => {
    mockGet
      .mockRejectedValueOnce({ response: { status: 401 } })
      .mockRejectedValueOnce(new Error('Network error'));

    const result = await fetchUser();
    expect(result.first_name).toBe('Guest');
    expect(result.isDemo).toBe(true);
    expect(result.user_id).toBe(0);
  });
});
