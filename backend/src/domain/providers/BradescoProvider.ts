import { IBankData } from '../../types/index.js'
import logger from '../../utils/logger.js'

export class BradescoProvider {
  async fetchCustomerData(documentId: string): Promise<IBankData> {
    logger.info(`Bradesco Provider: Fetching data for ${documentId}`)
    
    await new Promise((resolve) => setTimeout(resolve, 4000))

    logger.info(`Bradesco Provider: Data fetched`)

    return {
      totalDebt: Math.random() * 100000,
      creditScore: Math.floor(Math.random() * 900) + 200,
      accountAge: Math.floor(Math.random() * 30),
      accountStatus: 'ACTIVE',
    }
  }
}
