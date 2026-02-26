import { Job } from 'bull'
import logger from '../../utils/logger.js'
import { IJobPayload } from '../../types/index.js'

export const processNotification = async (job: Job<IJobPayload>): Promise<any> => {
  const { appId } = job.data

  try {
    logger.info(`Notification job: ${appId}`)
    return { success: true }
  } catch (error) {
    logger.error(`Notification failed: ${appId}`, error)
    throw error
  }
}
