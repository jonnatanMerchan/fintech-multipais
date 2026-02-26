import { Express } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import logger from '../utils/logger.js'

export const setupSecurity = (app: Express) => {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  )

  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    })
  )

  app.use((req, res, next) => {
    const queryKeys = Object.keys(req.query)
    for (const key of queryKeys) {
      if (Array.isArray(req.query[key])) {
        return res.status(400).json({ error: 'Invalid query parameters' })
      }
    }
    next()
  })

  app.disable('x-powered-by')

}
