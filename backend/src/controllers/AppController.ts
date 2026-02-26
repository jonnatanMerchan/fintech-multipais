import { Request, Response } from 'express'
import { AppService } from '../services/AppService.js'
import { ValidationService } from '../services/ValidationService.js'
import logger from '../utils/logger.js'

const appService = new AppService()

export class AppController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { country_code, full_name, document_type, identity_document, requested_amount, monthly_income } = req.body

      // ✅ VALIDACIÓN COMPLETA
      const validation = ValidationService.validateCreateApplication(req.body)
      if (!validation.valid) {
        logger.warn(`Validation failed: ${JSON.stringify(validation.errors)}`)
        res.status(400).json({
          success: false,
          error: 'Validación fallida',
          errors: validation.errors,
        })
        return
      }

      const app = await appService.create({
        country_code,
        full_name,
        document_type,
        identity_document,
        requested_amount,
        monthly_income,
      } as any)

      res.status(201).json({
        success: true,
        data: app,
      })
    } catch (error: any) {
      logger.error('Create app error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'CREATE_ERROR',
          },
        ],
      })
    }
  }

  static async findById(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id as string
      const app = await appService.findById(parseInt(idParam))

      if (!app) {
        res.status(404).json({
          success: false,
          error: 'Solicitud no encontrada',
          errors: [
            {
              field: 'id',
              message: `Solicitud con ID ${idParam} no existe`,
              code: 'APPLICATION_NOT_FOUND',
            },
          ],
        })
        return
      }

      res.json({ success: true, data: app })
    } catch (error: any) {
      logger.error('Find app error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'FIND_ERROR',
          },
        ],
      })
    }
  }

  static async findAll(req: Request, res: Response): Promise<void> {
    try {
      const { country_code, status } = req.query

      const filter: Record<string, any> = {}
      if (country_code) filter.country_code = country_code
      if (status) filter.status = status

      const apps = await appService.findAll(filter)

      res.json({
        success: true,
        data: apps,
        count: apps.length,
      })
    } catch (error: any) {
      logger.error('Find all apps error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'FIND_ALL_ERROR',
          },
        ],
      })
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id as string
      const { status, risk_score } = req.body

      const app = await appService.update(parseInt(idParam), {
        status,
        risk_score,
      } as any)

      res.json({
        success: true,
        data: app,
      })
    } catch (error: any) {
      logger.error('Update app error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'UPDATE_ERROR',
          },
        ],
      })
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const idParam = req.params.id as string

      await appService.delete(parseInt(idParam))

      res.json({
        success: true,
        message: 'Solicitud eliminada correctamente',
      })
    } catch (error: any) {
      logger.error('Delete app error:', error.message)
      res.status(400).json({
        success: false,
        error: error.message,
        errors: [
          {
            field: 'general',
            message: error.message,
            code: 'DELETE_ERROR',
          },
        ],
      })
    }
  }
}
