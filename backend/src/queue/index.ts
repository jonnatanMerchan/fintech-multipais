import Bull from 'bull'
import logger from '../utils/logger.js'
import { IJobPayload } from '../types/index.js'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

export const riskQueue = new Bull<IJobPayload>('risk-eval', redisUrl)
export const auditQueue = new Bull<IJobPayload>('audit', redisUrl)
export const notifyQueue = new Bull<IJobPayload>('notify', redisUrl)

riskQueue.on('completed', (job) => {
  logger.info(`Risk eval completed: ${job.id}`)
})

riskQueue.on('failed', (job, err) => {
  logger.error(`Risk eval failed: ${job?.id}`, err)
})

export const enqueueRiskEval = (appId: number): Promise<Bull.Job<IJobPayload>> => {
  return riskQueue.add({ appId } as IJobPayload, { attempts: 3 })
}
