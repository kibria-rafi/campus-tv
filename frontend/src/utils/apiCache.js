/**
 * Lightweight in-memory GET cache with in-flight request deduplication.
 * Makes back/forward navigation between Home, News, and Video Archive instant
 * while keeping data fresh via short TTLs.
 */

const cache = new Map(); // url -> { data, expiry }
const inflight = new Map(); // url -> Promise<any>

/**
 * Synchronously return cached data if still fresh (used for instant initial state).
 */
export function getCached(url) {
  const entry = cache.get(url);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(url);
    return null;
  }
  return entry.data;
}

/**
 * Fetch JSON with TTL caching and in-flight deduplication.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {number} [options.ttlMs=60000]
 * @param {AbortSignal} [options.signal]
 * @param {boolean} [options.force=false]
 */
export async function fetchJsonCached(
  url,
  { ttlMs = 60_000, signal, force = false } = {}
) {
  if (!force) {
    const cached = getCached(url);
    if (cached !== null) return cached;

    if (inflight.has(url)) {
      return inflight.get(url);
    }
  }

  const request = fetch(url, { signal })
    .then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || body.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      cache.set(url, { data, expiry: Date.now() + ttlMs });
      return data;
    })
    .finally(() => {
      inflight.delete(url);
    });

  inflight.set(url, request);
  return request;
}
