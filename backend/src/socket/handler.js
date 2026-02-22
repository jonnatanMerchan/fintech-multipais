import logger from '../utils/logger.js';

export const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on('subscribe:apps', (countryCode) => {
      socket.join(`apps:${countryCode}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });
};

export const emitAppUpdate = (io, appId, data) => {
  io.emit('application:updated', { id: appId, ...data });
};

export const emitAppCreated = (io, app) => {
  io.to(`apps:${app.country_code}`).emit('application:created', app);
};
