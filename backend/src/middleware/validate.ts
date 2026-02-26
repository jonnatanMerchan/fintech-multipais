import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger.js'

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password: string): boolean => {
  return password.length >= 6
}

export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 255)
}

export const validateDocument = (doc: string, countryCode: string): boolean => {
  const cleanDoc = doc.replace(/[^a-zA-Z0-9]/g, '')

  switch (countryCode) {
    case 'CO':
      return /^\d{8,11}$/.test(cleanDoc) // CC: 8-11 dígitos
    case 'ES':
      return /^[0-9]{8}[A-Z]$/.test(cleanDoc) // DNI: 8 dígitos + letra
    case 'PT':
      return /^\d{9}$/.test(cleanDoc) // NIF: 9 dígitos
    case 'IT':
      return /^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(cleanDoc) // Codice
    case 'MX':
      return /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/.test(cleanDoc) // CURP
    case 'BR':
      return /^\d{11}$/.test(cleanDoc) // CPF: 11 dígitos
    default:
      return /^[a-zA-Z0-9]{5,15}$/.test(cleanDoc)
  }
}

export const validateCreateApp = (req: Request, res: Response, next: NextFunction) => {
  const { country_code, full_name, document_type, identity_document, requested_amount, monthly_income } = req.body

  if (!country_code || !full_name || !document_type || !identity_document || !requested_amount || !monthly_income) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  if (typeof full_name !== 'string' || typeof identity_document !== 'string') {
    return res.status(400).json({ error: 'Invalid field types' })
  }

  if (requested_amount <= 0 || monthly_income <= 0) {
    return res.status(400).json({ error: 'Amounts must be positive' })
  }

  if (!validateDocument(identity_document, country_code)) {
    return res.status(400).json({
      error: `Invalid document for country ${country_code}`,
    })
  }

  req.body.full_name = sanitizeInput(full_name)
  req.body.identity_document = sanitizeInput(identity_document)

  logger.info(`Request validated for ${country_code}`)
  next()
}
