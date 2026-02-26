import { useEffect, useState } from 'react'
import { useApp } from './useApp'
import { useApplicationSocket } from './useApplicationSocket'
import { IApplication } from '../types'

export const useApplicationWithPolling = (initialApps: IApplication[], countryCode?: string) => {
  const { fetchAll } = useApp()
  const liveApps = useApplicationSocket(initialApps, countryCode)
  const [pollingInterval, setPollingInterval] = useState<number | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      fetchAll()
    }, 2000)

    setPollingInterval(interval)

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [])

  return liveApps
}
