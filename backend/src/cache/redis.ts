import redis from 'redis'
import logger from '../utils/logger.js'

const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
})

client.on('error', (err) => logger.error('Redis error:', err))
client.on('connect', () => logger.info('Redis connected'))

export const getCache = async (key: string): Promise<any> => {
  try {
    const data = await client.get(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    logger.error('Cache get error:', error)
    return null
  }
}

export const setCache = async (
  key: string,
  value: any,
  ttl: number = 300
): Promise<void> => {
  try {
    await client.setEx(key, ttl, JSON.stringify(value))
  } catch (error) {
    logger.error('Cache set error:', error)
  }
}

export const deleteCache = async (key: string): Promise<void> => {
  try {
    await client.del(key)
  } catch (error) {
    logger.error('Cache delete error:', error)
  }
}

export default client
