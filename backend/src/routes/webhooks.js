import express from 'express';
import { WebhookController } from '../controllers/WebhookController.js';

const router = express.Router();

router.post('/bank', WebhookController.handleBankWebhook);

export default router;
