import express from 'express';
import appRoutes from './apps.js';
import authRoutes from './auth.js';
import webhookRoutes from './webhooks.js';

const router = express.Router();

router.use('/applications', appRoutes);
router.use('/auth', authRoutes);
router.use('/webhooks', webhookRoutes);

export default router;
