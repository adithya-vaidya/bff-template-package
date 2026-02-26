// import redis from 'redis';

/**
 * Cache Service
 * Manages Redis caching for datasource responses
 * Functional approach with connection pooling, TTL, and graceful degradation
 */

let redisClient = null;
let isRedisConnected = false;
const defaultTTL = parseInt(process.env.CACHE_TTL) || 3600; // 1 hour default

/**
 * Initialize Redis connection
 * Call this at application startup before creating the app
 * 
 * @returns {Promise<boolean>} True if connected, false if unavailable (graceful degradation)
 */
export async function initializeRedis() {
  try {
    const redisUrl = process.env.REDIS_URL;
    redisClient = redis.createClient({ url: redisUrl });

    redisClient.on('error', (err) => {
      console.error('⚠ Redis client error:', err);
      isRedisConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('✓ Connected to Redis');
      isRedisConnected = true;
    });

    await redisClient.connect();
    isRedisConnected = true;
    return true;
  } catch (error) {
    console.warn('⚠ Redis connection not available, caching will be disabled:', error.message);
    isRedisConnected = false;
    return false;
  }
}

/**
 * Get cached data by key
 * Returns null if Redis unavailable or key not found
 * 
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} Cached value or null
 */
export async function getFromCache(key) {
  if (!isRedisConnected || !redisClient) {
    return null;
  }

  try {
    const cached = await redisClient.get(key);
    if (cached) {
      console.log(`✓ Cache hit: ${key}`);
      return JSON.parse(cached);
    }
    return null;
  } catch (error) {
    console.warn(`⚠ Error retrieving cache for ${key}:`, error.message);
    return null;
  }
}

/**
 * Set cached data with TTL
 * Returns false if Redis unavailable (graceful degradation)
 * 
 * @param {string} key - Cache key
 * @param {any} value - Value to cache (will be JSON stringified)
 * @param {number} ttl - Time-to-live in seconds (default: 3600)
 * @returns {Promise<boolean>} True if cached, false if unavailable
 */
export async function setInCache(key, value, ttl = defaultTTL) {
  if (!isRedisConnected || !redisClient) {
    return false;
  }

  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    console.log(`✓ Cache set: ${key} (TTL: ${ttl}s)`);
    return true;
  } catch (error) {
    console.warn(`⚠ Error setting cache for ${key}:`, error.message);
    return false;
  }
}

/**
 * Delete cached data by key
 * 
 * @param {string} key - Cache key to delete
 * @returns {Promise<boolean>} True if deleted, false if not found or error
 */
export async function deleteFromCache(key) {
  if (!isRedisConnected || !redisClient) {
    return false;
  }

  try {
    const result = await redisClient.del(key);
    if (result > 0) {
      console.log(`✓ Cache deleted: ${key}`);
      return true;
    }
    return false;
  } catch (error) {
    console.warn(`⚠ Error deleting cache for ${key}:`, error.message);
    return false;
  }
}

/**
 * Clear all cached data matching a pattern
 * 
 * @param {string} pattern - Redis glob pattern (e.g., "users:*")
 * @returns {Promise<boolean>} True if cleared, false if error
 */
export async function clearCacheByPattern(pattern) {
  if (!isRedisConnected || !redisClient) {
    return false;
  }

  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(`✓ Cache cleared: ${keys.length} keys matching ${pattern}`);
      return true;
    }
    return false;
  } catch (error) {
    console.warn(`⚠ Error clearing cache by pattern ${pattern}:`, error.message);
    return false;
  }
}

/**
 * Check if Redis is currently connected
 * 
 * @returns {boolean} True if connected, false otherwise
 */
export function isRedisConnectedStatus() {
  return isRedisConnected;
}

/**
 * Disconnect from Redis
 * Call this at application shutdown
 * 
 * @returns {Promise<void>}
 */
export async function disconnectRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
      isRedisConnected = false;
      console.log('✓ Disconnected from Redis');
    } catch (error) {
      console.error('Error disconnecting from Redis:', error.message);
    }
  }
}
