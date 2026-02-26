import { ICAProvider } from './ICAProvider.js'
import { BBVAProvider } from './BBVAProvider.js'
import { SantanderProvider } from './SantanderProvider.js'
import { InterbankProvider } from './InterbankProvider.js'
import { BradescoProvider } from './BradescoProvider.js'
import logger from '../../utils/logger.js'

export const getProvider = (countryCode: string) => {
  const providers: Record<string, any> = {
    CO: new ICAProvider(),      // Colombia - ICA
    ES: new BBVAProvider(),      // España - BBVA
    PT: new SantanderProvider(), // Portugal - Santander
    IT: new SantanderProvider(), // Italia - Santander
    MX: new InterbankProvider(), // México - Interbank
    BR: new BradescoProvider(),  // Brasil - Bradesco
  }

  if (!providers[countryCode]) {
    logger.warn(`⚠️ No provider for country: ${countryCode}, using default`)
    return new ICAProvider()
  }

  return providers[countryCode]
}
