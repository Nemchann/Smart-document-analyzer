
import { Outlet } from 'react-router'

import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { MobileNavigation } from './MobileNavigation'

import type { Theme } from '../../hooks/useTheme'
import type { UserResponse } from '../../types/auth'

interface AppLayoutProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  user: UserResponse | null
  onLogout: () => void
}

export function AppLayout({
  theme,
  onThemeChange,
  user,
  onLogout,
}: AppLayoutProps) {
  return (
    <div className="app-shell">
      <div className="desktop-sidebar">
        <Sidebar
          user={user}
          onLogout={onLogout}
        />
      </div>

      <div className="app-workspace">
        <MobileNavigation
          user={user}
          theme={theme}
          onThemeChange={onThemeChange}
          onLogout={onLogout}
        />

        <div className="desktop-header">
          <Header
            theme={theme}
            onThemeChange={onThemeChange}
          />
        </div>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
