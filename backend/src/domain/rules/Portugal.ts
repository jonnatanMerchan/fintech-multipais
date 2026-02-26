import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class PortugalRules {
  validateDocument(nif: string): IValidationResult {
    if (!/^\d{9}$/.test(nif)) {
      return { valid: false, reason: 'NIF deve conter exatamente 9 dígitos' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const income = data.monthly_income || 1
    const requestRatio = data.requested_amount / income

    if (requestRatio > 8) {
      return { approved: false, reason: 'Montante solicitado muito elevado' }
    }

    return { approved: true }
  }

  getMaxAmount(): number {
    return 75000
  }
}
