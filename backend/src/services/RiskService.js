import logger from '../utils/logger.js';

export class RiskService {
  calculateRisk(application) {
    try {
      const { requested_amount, monthly_income, bank_info } = application;

      let risk = 0;
      const debtRatio = bank_info?.totalDebt / monthly_income || 0;
      const amountRatio = requested_amount / monthly_income;

      if (debtRatio > 0.5) risk += 30;
      if (amountRatio > 5) risk += 40;
      if (monthly_income < 1000) risk += 20;

      return Math.min(risk, 100);
    } catch (error) {
      logger.error('Risk calculation error:', error);
      return 50; // Default medium risk
    }
  }
}
