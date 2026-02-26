import redis from '../config/redis.js'
import logger from '../utils/logger.js'

export class CacheService {
  private prefix = 'fintech:'

  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await redis.get(this.prefix + key)
      if (data) {
        logger.info(`Cache HIT: ${key}`)
        return JSON.parse(data)
      }
      logger.info(`Cache MISS: ${key}`)
      return null
    } catch (error) {
      logger.error(`Cache get error for ${key}:`, error)
      return null
    }
  }

  async set<T>(key: string, value: T, ttl: number = 3600): Promise<void> {
    try {
      await redis.setex(
        this.prefix + key,
        ttl,
        JSON.stringify(value)
      )
      logger.info(`Cache SET: ${key} (TTL: ${ttl}s)`)
    } catch (error) {
      logger.error(`Cache set error for ${key}:`, error)
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await redis.del(this.prefix + key)
      logger.info(`Cache DELETE: ${key}`)
    } catch (error) {
      logger.error(`Cache delete error for ${key}:`, error)
    }
  }

  async invalidatePattern(pattern: string): Promise<void> {
    try {
      const keys = await redis.keys(this.prefix + pattern)
      if (keys.length > 0) {
        await redis.del(keys)
        logger.info(`Cache INVALIDATED: ${pattern} (${keys.length} keys)`)
      }
    } catch (error) {
      logger.error(`Cache invalidate error for ${pattern}:`, error)
    }
  }
}
