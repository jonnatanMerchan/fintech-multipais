import logger from '../utils/logger.js'

interface ValidationError {
  field: string
  message: string
  code: string
}

interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

export class ValidationService {

  static validateCreateApplication(data: any): ValidationResult {
    const errors: ValidationError[] = []

    if (!data.country_code) {
      errors.push({
        field: 'country_code',
        message: 'País es requerido',
        code: 'MISSING_COUNTRY',
      })
    } else if (!['CO', 'ES', 'PT', 'IT', 'MX', 'BR'].includes(data.country_code)) {
      errors.push({
        field: 'country_code',
        message: `País no soportado: ${data.country_code}`,
        code: 'INVALID_COUNTRY',
      })
    }

    if (!data.full_name) {
      errors.push({
        field: 'full_name',
        message: 'Nombre completo es requerido',
        code: 'MISSING_NAME',
      })
    } else if (data.full_name.length < 3) {
      errors.push({
        field: 'full_name',
        message: 'Nombre debe tener al menos 3 caracteres',
        code: 'NAME_TOO_SHORT',
      })
    } else if (data.full_name.length > 255) {
      errors.push({
        field: 'full_name',
        message: 'Nombre no puede exceder 255 caracteres',
        code: 'NAME_TOO_LONG',
      })
    }

    if (!data.document_type) {
      errors.push({
        field: 'document_type',
        message: 'Tipo de documento es requerido',
        code: 'MISSING_DOC_TYPE',
      })
    }

    const docValidation = this.validateDocument(
      data.identity_document,
      data.country_code,
      data.document_type
    )
    if (!docValidation.valid) {
      errors.push({
        field: 'identity_document',
        message: docValidation.message,
        code: docValidation.code,
      })
    }

    if (!data.requested_amount && data.requested_amount !== 0) {
      errors.push({
        field: 'requested_amount',
        message: 'Monto solicitado es requerido',
        code: 'MISSING_AMOUNT',
      })
    } else if (isNaN(data.requested_amount)) {
      errors.push({
        field: 'requested_amount',
        message: 'Monto solicitado debe ser un número',
        code: 'INVALID_AMOUNT_FORMAT',
      })
    } else if (data.requested_amount <= 0) {
      errors.push({
        field: 'requested_amount',
        message: 'Monto solicitado debe ser mayor a 0',
        code: 'AMOUNT_TOO_LOW',
      })
    } else if (data.requested_amount > 100000000) {
      errors.push({
        field: 'requested_amount',
        message: 'Monto solicitado excede el límite máximo',
        code: 'AMOUNT_TOO_HIGH',
      })
    }

    if (!data.monthly_income && data.monthly_income !== 0) {
      errors.push({
        field: 'monthly_income',
        message: 'Ingreso mensual es requerido',
        code: 'MISSING_INCOME',
      })
    } else if (isNaN(data.monthly_income)) {
      errors.push({
        field: 'monthly_income',
        message: 'Ingreso mensual debe ser un número',
        code: 'INVALID_INCOME_FORMAT',
      })
    } else if (data.monthly_income <= 0) {
      errors.push({
        field: 'monthly_income',
        message: 'Ingreso mensual debe ser mayor a 0',
        code: 'INCOME_TOO_LOW',
      })
    }

    if (data.requested_amount && data.monthly_income) {
      const ratio = data.requested_amount / data.monthly_income
      if (ratio > 20) {
        errors.push({
          field: 'requested_amount',
          message: `Monto solicitado es muy alto respecto a tu ingreso (relación: ${ratio.toFixed(1)}x)`,
          code: 'AMOUNT_INCOME_RATIO_HIGH',
        })
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  private static validateDocument(
    doc: string,
    country: string,
    docType: string
  ): { valid: boolean; message: string; code: string } {
    if (!doc) {
      return {
        valid: false,
        message: 'Documento de identidad es requerido',
        code: 'MISSING_DOCUMENT',
      }
    }

    const cleanDoc = doc.replace(/[^a-zA-Z0-9]/g, '')

    switch (country) {
      case 'CO':
        if (docType !== 'CC') {
          return {
            valid: false,
            message: `Documento inválido para Colombia. Tipo: ${docType}`,
            code: 'INVALID_DOC_TYPE_CO',
          }
        }
        if (!/^\d{8,11}$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'CC debe contener entre 8 y 11 dígitos',
            code: 'INVALID_CC_FORMAT',
          }
        }
        break

      case 'ES':
        if (!['DNI', 'NIF'].includes(docType)) {
          return {
            valid: false,
            message: 'Tipo de documento inválido para España',
            code: 'INVALID_DOC_TYPE_ES',
          }
        }
        if (!/^[0-9]{8}[A-Z]$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'DNI debe tener 8 dígitos seguido de una letra',
            code: 'INVALID_DNI_FORMAT',
          }
        }
        break

      case 'PT':
        if (docType !== 'NIF') {
          return {
            valid: false,
            message: 'Tipo de documento inválido para Portugal',
            code: 'INVALID_DOC_TYPE_PT',
          }
        }
        if (!/^\d{9}$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'NIF debe contener exactamente 9 dígitos',
            code: 'INVALID_NIF_FORMAT',
          }
        }
        break

      case 'IT':
        if (docType !== 'CF') {
          return {
            valid: false,
            message: 'Tipo de documento inválido para Italia',
            code: 'INVALID_DOC_TYPE_IT',
          }
        }
        if (!/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'Codice Fiscale inválido (formato esperado: RRGGAASSSNNNTTT)',
            code: 'INVALID_CF_FORMAT',
          }
        }
        break

      case 'MX':
        if (docType !== 'CURP') {
          return {
            valid: false,
            message: 'Tipo de documento inválido para México',
            code: 'INVALID_DOC_TYPE_MX',
          }
        }
        if (!/^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'CURP inválido',
            code: 'INVALID_CURP_FORMAT',
          }
        }
        break

      case 'BR':
        if (docType !== 'CPF') {
          return {
            valid: false,
            message: 'Tipo de documento inválido para Brasil',
            code: 'INVALID_DOC_TYPE_BR',
          }
        }
        if (!/^\d{11}$/.test(cleanDoc)) {
          return {
            valid: false,
            message: 'CPF debe contener exactamente 11 dígitos',
            code: 'INVALID_CPF_FORMAT',
          }
        }
        break

      default:
        return {
          valid: false,
          message: 'País no soportado',
          code: 'UNSUPPORTED_COUNTRY',
        }
    }

    return { valid: true, message: '', code: '' }
  }

  static validateEmail(email: string): ValidationResult {
    const errors: ValidationError[] = []

    if (!email) {
      errors.push({
        field: 'email',
        message: 'Email es requerido',
        code: 'MISSING_EMAIL',
      })
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({
        field: 'email',
        message: 'Email no es válido',
        code: 'INVALID_EMAIL_FORMAT',
      })
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  static validatePassword(password: string): ValidationResult {
    const errors: ValidationError[] = []

    if (!password) {
      errors.push({
        field: 'password',
        message: 'Contraseña es requerida',
        code: 'MISSING_PASSWORD',
      })
    } else if (password.length < 6) {
      errors.push({
        field: 'password',
        message: 'Contraseña debe tener al menos 6 caracteres',
        code: 'PASSWORD_TOO_SHORT',
      })
    } else if (password.length > 128) {
      errors.push({
        field: 'password',
        message: 'Contraseña no puede exceder 128 caracteres',
        code: 'PASSWORD_TOO_LONG',
      })
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }
}
