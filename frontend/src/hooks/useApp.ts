import { useState, useEffect } from 'react'
import api from '../services/api'
import { IApplication } from '../types'

interface UseAppOptions {
  id?: number
}

export const useApp = (options?: UseAppOptions) => {
  const [apps, setApps] = useState<IApplication[]>([])
  const [app, setApp] = useState<IApplication | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = async (filters: Record<string, any> = {}) => {
    setLoading(true)
    try {
      const response = await api.get('/applications', { params: filters })
      setApps(response.data.data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchById = async (appId: number) => {
    setLoading(true)
    try {
      const response = await api.get(`/applications/${appId}`)
      setApp(response.data.data)
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const create = async (data: IApplication) => {
    setLoading(true)
    try {
      const response = await api.post('/applications', data)
      setApps([response.data.data, ...apps])
      setError(null)
      return response.data.data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const update = async (appId: number, data: Partial<IApplication>) => {
    setLoading(true)
    try {
      const response = await api.put(`/applications/${appId}`, data)
      setApps(apps.map((a) => (a.id === appId ? response.data.data : a)))
      setError(null)
      return response.data.data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (options?.id) {
      fetchById(options.id)
    } else {
      fetchAll()
    }
  }, [options?.id])

  return { apps, app, loading, error, fetchAll, fetchById, create, update }
}
