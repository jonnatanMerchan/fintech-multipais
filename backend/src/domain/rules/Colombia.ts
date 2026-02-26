import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class ColombiaRules {
  validateDocument(cc: string): IValidationResult {
    if (!/^\d{8,11}$/.test(cc)) {
      return { valid: false, reason: 'CC debe contener entre 8 y 11 dígitos' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const income = data.monthly_income || 1
    const debtRatio = (data.bank_info?.totalDebt || 0) / income
    const requestRatio = data.requested_amount / income

    if (debtRatio > 0.5) {
      return { approved: false, reason: 'Ratio de deuda muy alto' }
    }

    if (requestRatio > 6) {
      return { approved: false, reason: 'Monto solicitado muy alto respecto al ingreso' }
    }

    return { approved: true }
  }

  getMaxAmount(): number {
    return 100_000_000
  }
}
