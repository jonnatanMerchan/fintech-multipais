import { useEffect, useState } from 'react'
import socket from '../services/socket'
import { IApplication } from '../types'

export const useSocket = () => {
  const [applications, setApplications] = useState<IApplication[]>([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    setConnected(socket.connected)

    socket.on('connect', () => {
      setConnected(true)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('application:created', (data: IApplication) => {
      setApplications((prev) => [data, ...prev])
    })

    socket.on('application:updated', (data: Partial<IApplication>) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === data.id
            ? { ...app, ...data }
            : app
        )
      )
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('application:created')
      socket.off('application:updated')
    }
  }, [])

  return { applications, connected }
}
