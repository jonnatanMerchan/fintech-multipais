import { IBankData } from '../../types/index.js'
import logger from '../../utils/logger.js'

export class SantanderProvider {
  async fetchCustomerData(documentId: string): Promise<IBankData> {
    logger.info(`Santander Provider: Fetching data for ${documentId}`)
    
    await new Promise((resolve) => setTimeout(resolve, 4000))

    logger.info(`Santander Provider: Data fetched`)

    return {
      totalDebt: Math.random() * 75000,
      creditScore: Math.floor(Math.random() * 900) + 300,
      accountAge: Math.floor(Math.random() * 25),
    }
  }
}
