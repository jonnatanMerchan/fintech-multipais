import io from 'socket.io-client'

const SOCKET_URL = 'http://localhost:3001'

const socket = io(SOCKET_URL, {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 10,
  transports: ['websocket', 'polling'],
  secure: false,
  rejectUnauthorized: false,
  forceNew: false,
  multiplex: true,
})

socket.on('connect', () => {
  console.log('Socket.IO connected:', socket.id)
  console.log('Socket URL:', SOCKET_URL)
  console.log('Socket state:', socket.connected)
})

socket.on('disconnect', (reason) => {
  console.warn('Socket disconnected:', reason)
})

socket.on('connect_error', (error) => {
  console.error('Connection error:', error)
})

socket.on('error', (error) => {
  console.error('Socket error:', error)
})

socket.onAny((event, ...args) => {
  console.log(`[EVENT] ${event}`, args)
})

export default socket
