import redis from 'redis';
import logger from '../utils/logger.js';

const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

client.on('error', (err) => logger.error('Redis error:', err));
client.on('connect', () => logger.info('✅ Redis connected'));

export default client;
