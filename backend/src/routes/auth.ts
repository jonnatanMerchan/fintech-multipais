import express, { Router } from 'express'
import { AuthController } from '../controllers/AuthController.js'
import { authLimiter } from '../middleware/rateLimiter.js'

const router: Router = express.Router()

router.post('/register', authLimiter, AuthController.register)
router.post('/login', authLimiter, AuthController.login)
router.get('/validate-email', AuthController.validateEmail)

export default router
