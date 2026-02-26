export interface IApplication {
  id?: number
  country_code: string
  full_name: string
  document_type: string
  identity_document: string
  requested_amount: number
  monthly_income: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVIEW_REQUIRED' | 'BANK_VERIFIED'
  risk_score?: number
  requires_review?: boolean
  bank_info?: Record<string, any>
  created_by_user_id?: string
  created_at?: string
  updated_at?: string
}

export interface IUser {
  id: string
  email: string
  full_name: string
  role: 'ADMIN' | 'ANALYST' | 'VIEWER'
  is_active: boolean
}

export interface IAuthResponse {
  user: IUser
  token: string
}

export interface IApiResponse<T> {
  success: boolean
  data: T
  error?: string
}

export interface ILoginPayload {
  email: string
  password: string
}

export interface IRegisterPayload {
  email: string
  password: string
  full_name: string
}

export interface ICreateApplicationPayload {
  country_code: string
  full_name: string
  document_type: string
  identity_document: string
  requested_amount: number
  monthly_income: number
}
