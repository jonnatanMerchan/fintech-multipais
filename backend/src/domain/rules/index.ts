import { ColombiaRules } from './Colombia.js'
import { SpainRules } from './Spain.js'
import { PortugalRules } from './Portugal.js'
import { ItalyRules } from './Italy.js'
import { MexicoRules } from './Mexico.js'
import { BrazilRules } from './Brazil.js'
import logger from '../../utils/logger.js'

class DefaultRules {
  validateDocument(doc: string): { valid: boolean; reason?: string } {
    if (!/^[a-zA-Z0-9]{5,15}$/.test(doc)) {
      return { valid: false, reason: 'Documento inválido' }
    }
    return { valid: true }
  }

  evaluateRequest(data: any): { approved: boolean; reason?: string } {
    return { approved: true }
  }

  getMaxAmount(): number {
    return 100_000_000
  }
}

export const getRules = (countryCode: string) => {
  const rules: Record<string, any> = {
    CO: new ColombiaRules(),
    ES: new SpainRules(),
    PT: new PortugalRules(),
    IT: new ItalyRules(),
    MX: new MexicoRules(),
    BR: new BrazilRules(),
  }

  if (!rules[countryCode]) {
    logger.warn(`⚠️ No rules for country: ${countryCode}, using default`)
    return new DefaultRules()
  }

  return rules[countryCode]
}
