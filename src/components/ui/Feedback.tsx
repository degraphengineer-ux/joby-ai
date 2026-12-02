import { isValidElement, useEffect, type ReactNode } from 'react'
import { useNotification } from './NotificationContext'
import { LoaderCircle } from './icons'

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-navy/10 bg-white p-6 text-sm text-slatebody" role="status">
      <LoaderCircle size={20} className="shrink-0 animate-spin text-coral" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function LoadingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold text-slatebody" role="status">
      <LoaderCircle size={20} className="animate-spin text-coral" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

function getNotificationText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getNotificationText).filter(Boolean).join(' ')
  if (isValidElement<{ children?: ReactNode }>(node)) return getNotificationText(node.props.children)
  return ''
}

export function ErrorState({ children }: { children: ReactNode }) {
  const notify = useNotification()
  const message = getNotificationText(children)

  useEffect(() => {
    if (message) notify(message, 'error')
  }, [message, notify])

  return null
}

export function SuccessState({ children }: { children: ReactNode }) {
  const notify = useNotification()
  const message = getNotificationText(children)

  useEffect(() => {
    if (message) notify(message, 'success')
  }, [message, notify])

  return null
}

export function EmptyState({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="rounded-xl border border-dashed border-navy/20 bg-white px-6 py-10 text-center">
      <h2 className="font-bold text-navy">{title}</h2>
      <div className="mt-2 text-sm leading-6 text-slatebody">{children}</div>
    </div>
  )
}
