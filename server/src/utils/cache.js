/**
 * In-Memory LRU Cache Utility.
 * True LRU: both get() and set() promote entries to MRU position.
 * Drop-in replacement for Redis — same API contract.
 *
 * @module cache
 */

const { MAX_CACHE_SIZE } = require('./constants');

/** @type {Map<string, {value: any, expiresAt: number}>} */
const store = new Map();
let _hits = 0;
let _misses = 0;

/**
 * Get a cached value. Promotes entry to MRU on hit.
 * @template T
 * @param {string} key
 * @returns {T|null} cached value or null
 */
function get(key) {
  const entry = store.get(key);
  if (!entry) { _misses++; return null; }
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    _misses++;
    return null;
  }
  // Promote to MRU by re-inserting at tail
  store.delete(key);
  store.set(key, entry);
  _hits++;
  return entry.value;
}

/**
 * Set a value. Promotes existing keys (true LRU). Evicts oldest when full.
 * @template T
 * @param {string} key
 * @param {T} value
 * @param {number} [ttlSeconds=300]
 */
function set(key, value, ttlSeconds = 300) {
  // Delete first to re-insert at tail (true LRU for existing keys)
  if (store.has(key)) {
    store.delete(key);
  } else if (store.size >= MAX_CACHE_SIZE) {
    const lruKey = store.keys().next().value;
    store.delete(lruKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
}

/** @param {string} key */
function del(key) { store.delete(key); }

/** @param {string} prefix — delete all keys starting with prefix */
function delByPrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}

function flush() { store.clear(); _hits = 0; _misses = 0; }

/** @returns {{ size: number, maxSize: number, hits: number, misses: number, hitRate: string }} */
function getCacheStats() {
  const total = _hits + _misses;
  return {
    size: store.size,
    maxSize: MAX_CACHE_SIZE,
    hits: _hits,
    misses: _misses,
    hitRate: total > 0 ? `${((_hits / total) * 100).toFixed(1)}%` : '0%',
  };
}

module.exports = { get, set, del, delByPrefix, flush, getCacheStats };
