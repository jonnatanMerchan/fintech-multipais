import express, { Router, Request, Response } from 'express'
import { Application } from '../models/index.js'
import { WebhookService } from '../services/WebhookService.js'
import logger from '../utils/logger.js'

const router: Router = express.Router()
const webhookService = new WebhookService()

router.post('/bank-status', async (req: Request, res: Response): Promise<void> => {
  try {
    const { applicationId, status, riskScore } = req.body

    logger.info(`Received webhook from bank for app ${applicationId}`)

    const app = await Application.findByPk(applicationId)
    if (!app) {
      res.status(404).json({ error: 'Application not found' })
      return
    }

    await app.update({
      status,
      risk_score: riskScore,
    })

    await webhookService.logIncoming(applicationId, 'bank_status_update', {
      status,
      riskScore,
    })

    logger.info(`Application ${applicationId} updated via webhook`)
    res.json({ success: true, message: 'Webhook processed' })
  } catch (error: any) {
    logger.error('Webhook error:', error.message)
    res.status(400).json({ error: error.message })
  }
})

export default router
