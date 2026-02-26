import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class ItalyRules {
  validateDocument(cf: string): IValidationResult {
    if (!/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(cf)) {
      return { valid: false, reason: 'Codice Fiscale non valido' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const income = data.monthly_income || 1
    const debtRatio = (data.bank_info?.totalDebt || 0) / income

    if (debtRatio > 0.7) {
      return { approved: false, reason: 'Rapporto debito troppo alto' }
    }

    return { approved: true }
  }

  getMaxAmount(): number {
    return 100000
  }
}
