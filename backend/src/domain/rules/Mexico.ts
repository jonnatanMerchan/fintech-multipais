import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class MexicoRules {
  validateDocument(curp: string): IValidationResult {
    if (!/^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/.test(curp)) {
      return { valid: false, reason: 'CURP inválido' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const income = data.monthly_income || 1
    const requestRatio = data.requested_amount / income

    if (requestRatio > 7) {
      return { approved: false, reason: 'Monto solicitado muy alto respecto al ingreso' }
    }

    return { approved: true }
  }

  getMaxAmount(): number {
    return 50000
  }
}
