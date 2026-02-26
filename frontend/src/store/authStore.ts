import { create } from 'zustand'
import { IUser } from '../types'

interface AuthStoreState {
  user: IUser | null
  token: string | null
  setUser: (user: IUser | null) => void
  setToken: (token: string | null) => void
  setAuth: (user: IUser, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  token: null,

  setUser: (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
    set({ user })
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
    set({ token })
  },

  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('token', token)
    set({ user, token })
  },

  logout: () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  isAuthenticated: () => {
    const state = get()
    return !!state.token && !!state.user
  },
}))
