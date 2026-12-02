import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './routes'
import { AuthProvider } from '../features/auth/AuthContext'
import { SiteMotion } from '../components/motion/SiteMotion'
import { NotificationProvider } from '../components/ui/Notifications'
import { ThemeProvider } from '../components/ui/ThemeProvider'

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <SiteMotion>
              <AppRoutes />
            </SiteMotion>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
