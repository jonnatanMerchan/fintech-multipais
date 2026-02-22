import Bull from 'bull';
import logger from '../utils/logger.js';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const riskQueue = new Bull('risk-eval', redisUrl);
export const auditQueue = new Bull('audit', redisUrl);
export const notifyQueue = new Bull('notify', redisUrl);

riskQueue.on('completed', (job) => {
  logger.info(`Risk eval completed: ${job.id}`);
});

riskQueue.on('failed', (job, err) => {
  logger.error(`Risk eval failed: ${job.id}`, err);
});

export const enqueueRiskEval = (appId) => {
  return riskQueue.add({ appId }, { attempts: 3 });
};
