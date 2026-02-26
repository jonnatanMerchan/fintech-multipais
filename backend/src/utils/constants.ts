export const COUNTRIES: Record<string, { name: string; currency: string }> = {
  CO: { name: 'Colombia', currency: 'COP' },
  ES: { name: 'Spain', currency: 'EUR' },
  PT: { name: 'Portugal', currency: 'EUR' },
  IT: { name: 'Italy', currency: 'EUR' },
  MX: { name: 'Mexico', currency: 'MXN' },
  BR: { name: 'Brazil', currency: 'BRL' },
}

export const APP_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  REVIEW_REQUIRED: 'REVIEW_REQUIRED',
  BANK_VERIFIED: 'BANK_VERIFIED',
}

export const JOB_TYPES = {
  RISK_EVALUATION: 'RISK_EVALUATION',
  AUDIT: 'AUDIT',
  NOTIFICATION: 'NOTIFICATION',
  WEBHOOK: 'WEBHOOK',
}
