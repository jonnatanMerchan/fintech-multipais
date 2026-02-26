import { Request } from 'express'

export interface IApplication {
  id?: number
  country_code: string
  full_name: string
  document_type: string
  identity_document: string
  requested_amount: number
  monthly_income: number
  status: string
  risk_score?: number
  requires_review?: boolean
  bank_info?: Record<string, any>
  created_by_user_id?: string
  created_at?: Date
  updated_at?: Date
}

export interface IUser {
  id: string
  email: string
  password_hash: string
  full_name: string
  role: 'ADMIN' | 'ANALYST' | 'VIEWER'
  is_active: boolean
  last_login_at?: Date
}

export interface IBankData {
  totalDebt?: number
  creditScore?: number
  accountAge?: number
  accountStatus?: string
  monthlyAverage?: number
}

export interface IValidationResult {
  valid: boolean
  reason?: string
}

export interface IRiskEvaluation {
  approved: boolean
  requiresReview?: boolean
  reason?: string
}

export interface IJobPayload {
  appId: number
  [key: string]: any
}

export interface IRequestWithUser extends Request {
  user?: {
    id: string
    email: string
    role: string
  }
}
