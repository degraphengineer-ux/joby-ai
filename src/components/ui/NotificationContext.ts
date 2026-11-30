import { createContext, useContext } from 'react'

export type NotificationTone = 'success' | 'error' | 'warning' | 'info'

export type NotificationContextValue = {
  notify: (message: string, tone?: NotificationTone) => void
}

export const NotificationContext = createContext<NotificationContextValue | null>(null)

export function useNotification() {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotification must be used within a NotificationProvider')
  return context.notify
}
