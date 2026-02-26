import { Request, Response } from 'express'
import { AuthService } from '../services/AuthService.js'
import { ValidationService } from '../services/ValidationService.js'
import logger from '../utils/logger.js'

const authService = new AuthService()

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, full_name } = req.body

      const emailValidation = ValidationService.validateEmail(email)
      if (!emailValidation.valid) {
        res.status(400).json({
          success: false,
          error: 'Email inválido',
          errors: emailValidation.errors,
        })
        return
      }

      const passwordValidation = ValidationService.validatePassword(password)
      if (!passwordValidation.valid) {
        res.status(400).json({
          success: false,
          error: 'Contraseña inválida',
          errors: passwordValidation.errors,
        })
        return
      }

      if (!full_name || full_name.trim().length < 3) {
        res.status(400).json({
          success: false,
          error: 'Nombre inválido',
          errors: [
            {
              field: 'full_name',
              message: 'Nombre debe tener al menos 3 caracteres',
              code: 'NAME_TOO_SHORT',
            },
          ],
        })
        return
      }

      const result = await authService.register(email, password, full_name)

      res.status(201).json({
        success: true,
        data: result,
      })
    } catch (error: any) {
      logger.error('Register error:', error.message)
      
      if (error.message.includes('already exists')) {
        res.status(400).json({
          success: false,
          error: 'El email ya está registrado',
          errors: [
            {
              field: 'email',
              message: 'Este email ya tiene una cuenta',
              code: 'EMAIL_ALREADY_EXISTS',
            },
          ],
        })
        return
      }

      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'REGISTER_ERROR',
          },
        ],
      })
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        res.status(400).json({
          success: false,
          error: 'Email y contraseña son requeridos',
          errors: [
            {
              field: 'general',
              message: 'Ingresa tu email y contraseña',
              code: 'MISSING_CREDENTIALS',
            },
          ],
        })
        return
      }

      logger.info(`Login attempt for: ${email}`)

      const result = await authService.login(email, password)

      if (!result) {
        logger.warn(`Login failed for: ${email}`)
        res.status(401).json({
          success: false,
          error: 'Email o contraseña incorrectos',
          errors: [
            {
              field: 'credentials',
              message: 'Email o contraseña incorrectos',
              code: 'INVALID_CREDENTIALS',
            },
          ],
        })
        return
      }

      logger.info(`Login success for: ${email}`)

      res.json({
        success: true,
        data: result,
      })
    } catch (error: any) {
      logger.error('Login error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'LOGIN_ERROR',
          },
        ],
      })
    }
  }

  static async validateEmail(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.query

      if (!email || typeof email !== 'string') {
        res.status(400).json({ available: false })
        return
      }

      const available = await authService.isEmailAvailable(email)
      res.json({ available })
    } catch (error: any) {
      logger.error('Validate email error:', error.message)
      res.status(400).json({ available: false, error: error.message })
    }
  }
}
