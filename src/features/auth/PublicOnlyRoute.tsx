import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { LoadingIndicator } from '../../components/ui/Feedback'
import { useAuth } from './useAuth'

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-warm" role="status">
        <LoadingIndicator label="Restoring your session..." />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/onboarding" replace />
  }

  return children
}
