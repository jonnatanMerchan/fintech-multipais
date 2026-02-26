import { Job } from 'bull'
import logger from '../../utils/logger.js'
import { IJobPayload } from '../../types/index.js'

export const processAudit = async (job: Job<IJobPayload>): Promise<any> => {
  const { appId } = job.data

  try {
    logger.info(`Audit job: ${appId}`)
    return { success: true }
  } catch (error) {
    logger.error(`Audit failed: ${appId}`, error)
    throw error
  }
}
