export class ColombiaRules {
  validateDocument(cc) {
    if (!/^\d{11}$/.test(cc)) {
      return { valid: false, reason: 'INVALID_CC_FORMAT' };
    }
    return { valid: true };
  }

  evaluateRequest(data) {
    const { requested_amount, monthly_income, bank_info } = data;
    
    const debtRatio = bank_info?.totalDebt / monthly_income || 0;
    const requestRatio = requested_amount / monthly_income;

    if (debtRatio > 0.5) {
      return { approved: false, reason: 'HIGH_DEBT_RATIO' };
    }
    
    if (requestRatio > 6) {
      return { approved: false, reason: 'HIGH_REQUEST_RATIO' };
    }

    return { approved: true };
  }

  getMaxAmount() {
    return 100_000_000; // 100M COP
  }
}
