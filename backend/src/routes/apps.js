import express from 'express';
import { AppController } from '../controllers/AppController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateCreateApp } from '../middleware/validate.js';

const router = express.Router();

router.post('/', authMiddleware, validateCreateApp, AppController.create);
router.get('/', authMiddleware, AppController.list);
router.get('/:id', authMiddleware, AppController.getById);
router.put('/:id', authMiddleware, AppController.update);
router.delete('/:id', authMiddleware, AppController.delete);

export default router;
