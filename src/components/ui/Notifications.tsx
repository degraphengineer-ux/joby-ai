import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from './icons'
import { NotificationContext, type NotificationTone } from './NotificationContext'

type Notification = {
  id: number
  message: string
  tone: NotificationTone
}

const toneStyles: Record<NotificationTone, { icon: typeof CheckCircle2; color: string; label: string }> = {
  success: { icon: CheckCircle2, color: 'text-success', label: 'Success' },
  error: { icon: AlertTriangle, color: 'text-error', label: 'Error' },
  warning: { icon: AlertTriangle, color: 'text-warning', label: 'Warning' },
  info: { icon: Info, color: 'text-teal', label: 'Information' },
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) clearTimeout(timer)
    timers.current.delete(id)
    setNotifications((current) => current.filter((notification) => notification.id !== id))
  }, [])

  const notify = useCallback((message: string, tone: NotificationTone = 'success') => {
    const id = ++nextId.current
    setNotifications((current) => [...current, { id, message, tone }])
    timers.current.set(id, setTimeout(() => dismiss(id), 5000))
  }, [dismiss])

  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    timers.current.clear()
  }, [])

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <div className="notification-stack" role="region" aria-label="Notifications">
        {notifications.map(({ id, message, tone }) => {
          const { icon: Icon, color, label } = toneStyles[tone]
          return (
            <div
              key={id}
              className="notification-toast"
              role={tone === 'error' ? 'alert' : 'status'}
              aria-live={tone === 'error' ? 'assertive' : 'polite'}
            >
              <Icon className={`notification-toast__icon ${color}`} size={22} aria-hidden="true" />
              <span className="notification-toast__message">
                <span className="sr-only">{label}: </span>
                {message}
              </span>
              <button
                type="button"
                className="notification-toast__dismiss"
                onClick={() => dismiss(id)}
                aria-label="Dismiss notification"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}
