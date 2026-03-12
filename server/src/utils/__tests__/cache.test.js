const cache = require('../cache');

beforeEach(() => {
  cache.flush();
});

describe('cache', () => {
  describe('get / set', () => {
    it('returns null for a missing key', () => {
      expect(cache.get('nope')).toBeNull();
    });

    it('stores and retrieves a value', () => {
      cache.set('key1', { foo: 'bar' });
      expect(cache.get('key1')).toEqual({ foo: 'bar' });
    });

    it('overwrites existing key', () => {
      cache.set('k', 1);
      cache.set('k', 2);
      expect(cache.get('k')).toBe(2);
    });
  });

  describe('TTL expiry', () => {
    it('returns null for an expired entry', () => {
      jest.useFakeTimers();
      cache.set('exp', 'value', 1); // 1 second TTL
      jest.advanceTimersByTime(2000);
      expect(cache.get('exp')).toBeNull();
      jest.useRealTimers();
    });
  });

  describe('LRU eviction', () => {
    it('evicts the least-recently-used entry when full', () => {
      // MAX_CACHE_SIZE is 500, but we can test LRU behavior:
      // fill 500 entries, then add one more — first should be evicted
      const { MAX_CACHE_SIZE } = require('../constants');
      for (let i = 0; i < MAX_CACHE_SIZE; i++) {
        cache.set(`key_${i}`, i);
      }
      // Access key_0 to promote it
      cache.get('key_0');
      // Add a new key — should evict key_1 (oldest non-promoted)
      cache.set('new_key', 'new');
      expect(cache.get('key_1')).toBeNull();
      expect(cache.get('key_0')).toBe(0); // was promoted
      expect(cache.get('new_key')).toBe('new');
    });
  });

  describe('del', () => {
    it('removes a specific key', () => {
      cache.set('a', 1);
      cache.del('a');
      expect(cache.get('a')).toBeNull();
    });
  });

  describe('delByPrefix', () => {
    it('removes all keys matching a prefix', () => {
      cache.set('analytics:overview', 1);
      cache.set('analytics:funnel', 2);
      cache.set('user:1', 3);
      cache.delByPrefix('analytics:');
      expect(cache.get('analytics:overview')).toBeNull();
      expect(cache.get('analytics:funnel')).toBeNull();
      expect(cache.get('user:1')).toBe(3);
    });
  });

  describe('flush', () => {
    it('clears all entries', () => {
      cache.set('a', 1);
      cache.set('b', 2);
      cache.flush();
      expect(cache.get('a')).toBeNull();
      expect(cache.get('b')).toBeNull();
    });
  });

  describe('getCacheStats', () => {
    it('returns correct stats', () => {
      cache.set('x', 1);
      cache.get('x');       // hit
      cache.get('missing'); // miss

      const stats = cache.getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.hits).toBe(1);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBe('50.0%');
    });

    it('returns 0% hit rate when no operations', () => {
      const stats = cache.getCacheStats();
      expect(stats.hitRate).toBe('0%');
    });
  });
});
