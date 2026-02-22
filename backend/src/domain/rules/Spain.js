export class SpainRules {
  validateDocument(dni) {
    if (!/^\d{8}[A-Z]$/.test(dni)) {
      return { valid: false, reason: 'INVALID_DNI_FORMAT' };
    }
    return { valid: true };
  }

  evaluateRequest(data) {
    const { requested_amount } = data;
    const THRESHOLD = 15000;

    return {
      approved: true,
      requiresReview: requested_amount > THRESHOLD,
    };
  }

  getMaxAmount() {
    return 50000; // 50k EUR
  }
}
