import { useState } from 'react'
import api from '../services/api'
import { IUser, ILoginPayload, IRegisterPayload } from '../types'

export const useAuth = () => {
  const [user, setUser] = useState<IUser | null>(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const login = async (payload: ILoginPayload) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/login', payload)
      const { token, user: userData } = response.data.data

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      return { token, user: userData }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Error al iniciar sesión'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload: IRegisterPayload) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/register', payload)
      const { token, user: userData } = response.data.data

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      return { token, user: userData }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Error al registrarse'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setUser(null)
  }

  return { user, loading, error, login, register, logout }
}
