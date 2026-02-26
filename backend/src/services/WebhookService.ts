import { WebhookLog } from '../models/index.js'
import logger from '../utils/logger.js'

export class WebhookService {
  async logIncoming(
    appId: number,
    event: string,
    payload: Record<string, any>
  ): Promise<WebhookLog> {
    try {
      const log = await WebhookLog.create({
        application_id: appId,
        webhook_type: 'incoming',
        event,
        payload,
        status: 'success',
      })

      logger.info(`📥 Incoming webhook logged: ${event} for app ${appId}`)
      return log
    } catch (error) {
      logger.error('Webhook log error:', error)
      throw error
    }
  }

  async logOutgoing(
    appId: number,
    event: string,
    payload: Record<string, any>,
    externalRef?: string
  ): Promise<WebhookLog> {
    try {
      const log = await WebhookLog.create({
        application_id: appId,
        webhook_type: 'outgoing',
        event,
        payload,
        status: 'success',
        external_reference: externalRef,
      })

      logger.info(`📤 Outgoing webhook logged: ${event} for app ${appId}`)
      return log
    } catch (error) {
      logger.error('Webhook log error:', error)
      throw error
    }
  }

  async sendWebhook(
    appId: number,
    event: string,
    data: Record<string, any>
  ): Promise<void> {
    try {
      logger.info(`Sending webhook: ${event} for app ${appId}`)

      const externalEndpoint = process.env.EXTERNAL_WEBHOOK_URL || 'http://localhost:4000/webhooks'
      
      const payload = {
        event,
        applicationId: appId,
        timestamp: new Date().toISOString(),
        data,
      }


      logger.info(`Webhook would be sent to: ${externalEndpoint}`)
      
      await this.logOutgoing(appId, event, payload, `webhook_${Date.now()}`)
    } catch (error) {
      logger.error('Send webhook error:', error)
    }
  }
}
