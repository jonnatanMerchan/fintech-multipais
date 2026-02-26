import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class SpainRules {
  validateDocument(dni: string): IValidationResult {
    if (!/^[a-zA-Z0-9]{8,10}$/.test(dni)) {
      return { valid: false, reason: 'DNI/NIF inválido' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const THRESHOLD = 15000

    return {
      approved: true,
      requiresReview: data.requested_amount > THRESHOLD,
    }
  }

  getMaxAmount(): number {
    return 50000
  }
}
