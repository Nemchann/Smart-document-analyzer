
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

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
      <Sidebar
        user={user}
        onLogout={onLogout}
      />

      <div className="app-workspace">
        <Header
          theme={theme}
          onThemeChange={onThemeChange}
        />

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
