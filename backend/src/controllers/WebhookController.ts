import { Request, Response } from 'express'
import logger from '../utils/logger.js'

export class WebhookController {
  static async handleBankWebhook(req: Request, res: Response): Promise<void> {
    try {
      logger.info('Webhook received:', req.body)
      res.json({ success: true })
    } catch (error: any) {
      logger.error('Webhook error:', error)
      res.status(400).json({ error: error.message })
    }
  }
}
