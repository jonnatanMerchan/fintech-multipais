import { useEffect, useState } from 'react'
import api from '../services/api'
import socket from '../services/socket'
import { IApplication } from '../types'

export const useLiveApplications = () => {
  const [apps, setApps] = useState<IApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected'>('disconnected')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true)
        const response = await api.get('/applications')
        setApps(response.data.data || [])
      } catch (error) {
        console.error('Error fetching applications:', error)
        setApps([])
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()

    if (socket.connected) {
      setConnectionStatus('connected')
    }

    socket.on('connect', () => {
      setConnectionStatus('connected')

    })

    socket.on('disconnect', () => {
      setConnectionStatus('disconnected')
    })

    socket.on('application:updated', (updatedApp: IApplication) => {
      
      setApps((prevApps) => {
        const index = prevApps.findIndex((a) => a.id === updatedApp.id)
        
        if (index >= 0) {
          const newApps = [...prevApps]
          newApps[index] = { ...newApps[index], ...updatedApp }
          return newApps
        } else {

          return [...prevApps, updatedApp]
        }
      })
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('application:updated')
    }
  }, [])

  return {
    apps: apps || [],
    loading,
    connectionStatus,
  }
}
