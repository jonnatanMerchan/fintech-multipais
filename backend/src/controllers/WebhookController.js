import logger from '../utils/logger.js';

export class WebhookController {
  static async handleBankWebhook(req, res) {
    try {
      logger.info('Webhook received:', req.body);
      res.json({ success: true });
    } catch (error) {
      logger.error('Webhook error:', error);
      res.status(400).json({ error: error.message });
    }
  }
}
