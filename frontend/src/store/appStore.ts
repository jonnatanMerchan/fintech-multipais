import { create } from 'zustand'
import { IApplication } from '../types'

interface AppStoreState {
  apps: IApplication[]
  filter: {
    country_code: string | null
    status: string | null
  }
  setApps: (apps: IApplication[]) => void
  addApp: (app: IApplication) => void
  updateApp: (id: number, data: Partial<IApplication>) => void
  removeApp: (id: number) => void
  setFilter: (filter: { country_code?: string | null; status?: string | null }) => void
}

export const useAppStore = create<AppStoreState>((set) => ({
  apps: [],
  filter: { country_code: null, status: null },

  setApps: (apps) => set({ apps }),
  addApp: (app) => set((state) => ({ apps: [app, ...state.apps] })),
  updateApp: (id, data) =>
    set((state) => ({
      apps: state.apps.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),
  removeApp: (id) =>
    set((state) => ({
      apps: state.apps.filter((a) => a.id !== id),
    })),
  setFilter: (filter) =>
    set((state) => ({
      filter: { ...state.filter, ...filter },
    })),
}))
