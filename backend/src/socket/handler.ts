import { Server as SocketIOServer } from 'socket.io'
import logger from '../utils/logger.js'

export const setupSocketHandlers = (io: SocketIOServer): void => {
  io.on('connection', (socket) => {

    socket.on('subscribe:apps', (countryCode: string) => {
      socket.join(`apps:${countryCode}`)
    })

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`)
    })
  })
}

export const emitAppUpdate = (
  io: SocketIOServer,
  appId: number,
  data: Record<string, any>
): void => {
  io.emit('application:updated', { id: appId, ...data })
}

export const emitAppCreated = (
  io: SocketIOServer,
  app: Record<string, any>
): void => {
  io.to(`apps:${app.country_code}`).emit('application:created', app)
}
