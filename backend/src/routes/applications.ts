import express, { Router } from 'express'
import { AppController } from '../controllers/AppController.js'
import { authMiddleware } from '../middleware/auth.js'
import { validateCreateApp } from '../middleware/validate.js'

const router: Router = express.Router()

// Middleware
router.use(authMiddleware)

// Routes
router.post('/', validateCreateApp, AppController.create)
router.get('/', AppController.findAll)
router.get('/:id', AppController.findById)
router.put('/:id', AppController.update)
router.delete('/:id', AppController.delete)

export default router
