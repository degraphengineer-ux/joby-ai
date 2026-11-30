import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './routes'
import { AuthProvider } from '../features/auth/AuthContext'
import { SiteMotion } from '../components/motion/SiteMotion'
import { NotificationProvider } from '../components/ui/Notifications'

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <SiteMotion>
            <AppRoutes />
          </SiteMotion>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
