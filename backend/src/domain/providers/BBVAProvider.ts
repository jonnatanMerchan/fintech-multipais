import { IBankData } from '../../types/index.js'
import logger from '../../utils/logger.js'

export class BBVAProvider {
  async fetchCustomerData(dni: string): Promise<IBankData> {
    logger.info(`🏦 BBVA Provider: Fetching data for DNI ${dni}`)
    
    // Simular delay de 3-5 segundos para consulta bancaria
    await new Promise((resolve) => setTimeout(resolve, 4000))

    logger.info(`BBVA Provider: Data fetched`)

    return {
      accountStatus: 'ACTIVE',
      monthlyAverage: Math.random() * 5000 + 1000,
      accountAge: Math.floor(Math.random() * 30),
    }
  }
}
