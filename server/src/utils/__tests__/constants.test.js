const constants = require('../constants');

describe('constants', () => {
  it('exports CACHE_TTL_SECONDS as frozen object', () => {
    expect(constants.CACHE_TTL_SECONDS).toBeDefined();
    expect(constants.CACHE_TTL_SECONDS.OVERVIEW).toBe(300);
    expect(Object.isFrozen(constants.CACHE_TTL_SECONDS)).toBe(true);
  });

  it('exports ALLOWED_FILTER_VALUES as frozen object with Sets', () => {
    const { ALLOWED_FILTER_VALUES } = constants;
    expect(Object.isFrozen(ALLOWED_FILTER_VALUES)).toBe(true);
    expect(ALLOWED_FILTER_VALUES.country).toBeInstanceOf(Set);
    expect(ALLOWED_FILTER_VALUES.country.has('us')).toBe(true);
    expect(ALLOWED_FILTER_VALUES.country.has('invalid')).toBe(false);
  });

  it('has expected numeric bounds', () => {
    expect(constants.MAX_QUERY_ROWS).toBe(1000);
    expect(constants.MAX_CACHE_SIZE).toBe(500);
    expect(constants.MAX_DATE_RANGE_DAYS).toBe(365);
    expect(constants.DEFAULT_PAGE_SIZE).toBe(50);
    expect(constants.MAX_PAGE_SIZE).toBe(200);
    expect(constants.MAX_REVENUE_MONTHS).toBe(24);
    expect(constants.DEFAULT_REVENUE_MONTHS).toBe(5);
  });

  it('ACTIVE_USER_THRESHOLD_MS is 5 minutes', () => {
    expect(constants.ACTIVE_USER_THRESHOLD_MS).toBe(5 * 60 * 1000);
  });
});
