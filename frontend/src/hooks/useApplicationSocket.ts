import { useEffect, useState } from 'react'
import socket from '../services/socket'
import { IApplication } from '../types'

export const useApplicationSocket = (apps: IApplication[], countryCode?: string) => {
  const [liveApps, setLiveApps] = useState<IApplication[]>(apps)

  useEffect(() => {
    if (countryCode) {
      socket.emit('subscribe:apps', countryCode)
    }

    socket.on('application:updated', (updatedApp: Partial<IApplication>) => {
      setLiveApps((prev) =>
        prev.map((app) =>
          app.id === updatedApp.id
            ? { ...app, ...updatedApp }
            : app
        )
      )
    })

    socket.on('application:created', (newApp: IApplication) => {
      setLiveApps((prev) => [newApp, ...prev])
    })

    return () => {
      socket.off('application:updated')
      socket.off('application:created')
    }
  }, [countryCode])

  useEffect(() => {
    if (JSON.stringify(apps) !== JSON.stringify(liveApps)) {
      setLiveApps(apps)
    }
  }, [apps])

  return liveApps
}
