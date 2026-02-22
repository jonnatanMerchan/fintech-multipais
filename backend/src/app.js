import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import logger from './utils/logger.js';
import db from './config/db.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { setupSocketHandlers } from './socket/handler.js';
import { riskQueue } from './queue/index.js';
import { processRiskEvaluation } from './queue/workers/risk.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Socket.IO
setupSocketHandlers(io);

// Setup queue workers
riskQueue.process(processRiskEvaluation);

// Error handler
app.use(errorHandler);

// Start
const PORT = process.env.PORT || 3001;

const start = async () => {
  try {
    await db.authenticate();
    logger.info('✅ Database connected');

    await db.sync({ alter: false });
    logger.info('✅ Models synchronized');

    server.listen(PORT, () => {
      logger.info(`✅ Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Startup error:', error);
    process.exit(1);
  }
};

start();

export { app, server, io };
