import { IValidationResult, IRiskEvaluation, IApplication } from '../../types/index.js'

export class BrazilRules {
  validateDocument(cpf: string): IValidationResult {
    // CPF: 11 dígitos
    if (!/^\d{11}$/.test(cpf)) {
      return { valid: false, reason: 'CPF deve conter 11 dígitos' }
    }
    return { valid: true }
  }

  evaluateRequest(data: IApplication): IRiskEvaluation {
    const income = data.monthly_income || 1
    const creditScore = data.bank_info?.creditScore || 600

    // Regra Brasil: score financeiro
    if (creditScore < 500) {
      return { approved: false, reason: 'Score de crédito insuficiente' }
    }

    const requestRatio = data.requested_amount / income
    if (requestRatio > 6) {
      return { approved: false, reason: 'Capacidade de pagamento insuficiente' }
    }

    return { approved: true }
  }

  getMaxAmount(): number {
    return 80000
  }
}
