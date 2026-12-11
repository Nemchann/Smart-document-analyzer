
import { Outlet } from 'react-router'

import {
  ScanText,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react'

import type { Theme } from '../../hooks/useTheme'

import './AuthLayout.css'

interface AuthLayoutProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

const themes = [
  { value: 'light', label: 'Светлая тема', icon: Sun },
  { value: 'dark', label: 'Тёмная тема', icon: Moon },
  { value: 'system', label: 'Системная тема', icon: Monitor },
] as const

export function AuthLayout({
  theme,
  onThemeChange,
}: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <header className="auth-layout-header">
        <div className="auth-layout-brand">
          <div className="auth-layout-logo">
            <ScanText size={25} strokeWidth={1.8} />
          </div>

          <div>
            <strong>SmartDoc</strong>
            <span>Document AI</span>
          </div>
        </div>

        <div
          className="auth-layout-themes"
          role="group"
          aria-label="Тема оформления"
        >
          {themes.map((option) => {
            const Icon = option.icon

            return (
              <button
                key={option.value}
                type="button"
                title={option.label}
                aria-label={option.label}
                aria-pressed={theme === option.value}
                onClick={() => onThemeChange(option.value)}
              >
                <Icon size={19} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </header>

      <main className="auth-layout-main">
        <div className="auth-layout-content">
          <Outlet />
        </div>
      </main>

      <footer className="auth-layout-footer">
        SmartDoc · Система анализа автомобильных документов
      </footer>
    </div>
  )
}
