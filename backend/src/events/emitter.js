import { EventEmitter } from 'events';

export const appEventEmitter = new EventEmitter();

appEventEmitter.on('application:created', (app) => {
  console.log('Event: Application created', app.id);
});

appEventEmitter.on('application:updated', (app) => {
  console.log('Event: Application updated', app.id);
});
