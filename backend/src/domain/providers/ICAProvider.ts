import { IBankData } from '../../types/index.js'
import logger from '../../utils/logger.js'

export class ICAProvider {
  async fetchCustomerData(cc: string): Promise<IBankData> {
    logger.info(`ICA Provider: Fetching data for CC ${cc}`)
    
    // Simular delay de 3-5 segundos para consulta bancaria
    await new Promise((resolve) => setTimeout(resolve, 4000))

    logger.info(`ICA Provider: Data fetched`)

    return {
      totalDebt: Math.random() * 50000,
      creditScore: Math.floor(Math.random() * 900) + 300,
      accountAge: Math.floor(Math.random() * 20),
    }
  }
}
