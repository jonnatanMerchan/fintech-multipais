import { EventEmitter } from 'events'

export const appEventEmitter = new EventEmitter()

appEventEmitter.on('application:created', (app: any) => {
  console.log('Event: Application created', app.id)
})

appEventEmitter.on('application:updated', (app: any) => {
  console.log('Event: Application updated', app.id)
})
