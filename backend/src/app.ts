import express, { Express } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import logger from './utils/logger.js'
import db from './config/db.js'
import routes from './routes/index.js'
import { errorHandler } from './middleware/errorHandler.js'
import { setupSocketHandlers } from './socket/handler.js'
import { riskQueue } from './queue/index.js'
import { processRiskEvaluation, setIO } from './queue/workers/risk.js'
import { generalLimiter, authLimiter } from './middleware/rateLimiter.js'

dotenv.config()

const app: Express = express()
const server = http.createServer(app)

const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'

const io = new SocketIOServer(server, {
  cors: {
    origin: frontendUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})

logger.info(`Socket.IO configured for origin: ${frontendUrl}`)


app.use(cors({
  origin: frontendUrl,
  credentials: true,
}))

app.use(helmet())
app.disable('x-powered-by')


app.use(generalLimiter)
app.post('/api/auth/login', authLimiter)
app.post('/api/auth/register', authLimiter)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

app.use('/api', routes)

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() })
})

setupSocketHandlers(io)
logger.info('Socket.IO handlers registered')

setIO(io)
riskQueue.process(processRiskEvaluation)

riskQueue.on('completed', (job) => {
  logger.info(`Risk eval job completed: ${job.id}`)
})

riskQueue.on('failed', (job, err) => {
  logger.error(`Risk eval job failed: ${job?.id}`, err)
})

app.use(errorHandler)

const PORT = process.env.PORT || 3001

const start = async (): Promise<void> => {
  try {
    await db.authenticate()
    logger.info('Database connected')

    await db.sync({ alter: false })
    logger.info('Models synchronized')

    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`)
      logger.info(`CORS origin: ${frontendUrl}`)
      logger.info(`Socket.IO ready for WebSocket connections`)
    })
  } catch (error) {
    logger.error('Startup error:', error)
    process.exit(1)
  }
}

start()

export { app, server, io }
