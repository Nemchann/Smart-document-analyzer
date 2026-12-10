
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import type { Theme } from '../../hooks/useTheme'

interface AppLayoutProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

export function AppLayout({
  theme,
  onThemeChange,
}: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar />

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
