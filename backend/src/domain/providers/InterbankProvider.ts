import { IBankData } from '../../types/index.js'
import logger from '../../utils/logger.js'

export class InterbankProvider {
  async fetchCustomerData(documentId: string): Promise<IBankData> {
    logger.info(`Interbank Provider: Fetching data for ${documentId}`)
    
    await new Promise((resolve) => setTimeout(resolve, 4000))

    logger.info(`Interbank Provider: Data fetched`)

    return {
      accountStatus: 'ACTIVE',
      monthlyAverage: Math.random() * 6000 + 1000,
      accountAge: Math.floor(Math.random() * 20),
      creditScore: Math.floor(Math.random() * 850) + 300,
    }
  }
}
