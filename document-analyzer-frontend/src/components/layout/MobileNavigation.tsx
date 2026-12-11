
import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router'

import {
  Menu,
  X,
  ScanText,
  LayoutDashboard,
  Files,
  CloudUpload,
  GitCompare,
  Search,
  Settings,
  LogOut,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react'

import type { Theme } from '../../hooks/useTheme'
import type { UserResponse } from '../../types/auth'

import './MobileNavigation.css'

interface MobileNavigationProps {
  user: UserResponse | null
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onLogout: () => void
}

const navigation = [
  {
    to: '/',
    label: 'Обзор',
    icon: LayoutDashboard,
  },
  {
    to: '/documents',
    label: 'Документы',
    icon: Files,
  },
  {
    to: '/upload',
    label: 'Загрузка',
    icon: CloudUpload,
  },
  {
    to: '/compare',
    label: 'Сравнение',
    icon: GitCompare,
  },
  {
    to: '/search',
    label: 'Поиск',
    icon: Search,
  },
]

const themes = [
  { value: 'light', label: 'Светлая тема', icon: Sun },
  { value: 'dark', label: 'Тёмная тема', icon: Moon },
  { value: 'system', label: 'Системная тема', icon: Monitor },
] as const

export function MobileNavigation({
  user,
  theme,
  onThemeChange,
  onLogout,
}: MobileNavigationProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()

  function openMenu() {
    dialogRef.current?.showModal()
  }

  function closeMenu() {
    dialogRef.current?.close()
  }

  useEffect(() => {
    dialogRef.current?.close()
  }, [pathname])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)')

    function handleResize(event: MediaQueryListEvent) {
      if (event.matches) {
        dialogRef.current?.close()
      }
    }

    media.addEventListener('change', handleResize)

    return () => {
      media.removeEventListener('change', handleResize)
    }
  }, [])

  return (
    <>
      <header className="mobile-header">
        <button
          type="button"
          className="mobile-icon-button"
          aria-label="Открыть меню"
          aria-haspopup="dialog"
          onClick={openMenu}
        >
          <Menu size={23} aria-hidden="true" />
        </button>

        <div className="mobile-header-brand">
          SmartDoc
        </div>

        <div
          className="mobile-themes"
          role="group"
          aria-label="Тема оформления"
        >
          {themes.map((option) => {
            const Icon = option.icon

            return (
              <button
                key={option.value}
                type="button"
                aria-label={option.label}
                title={option.label}
                aria-pressed={theme === option.value}
                onClick={() => onThemeChange(option.value)}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            )
          })}
        </div>
      </header>

      <dialog
        ref={dialogRef}
        className="mobile-drawer"
        aria-label="Меню навигации"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMenu()
          }
        }}
      >
        <div className="mobile-drawer-content">
          <div className="mobile-drawer-header">
            <div className="mobile-brand-icon">
              <ScanText size={23} aria-hidden="true" />
            </div>

            <div className="mobile-brand-text">
              <strong>SmartDoc</strong>
              <span>Document AI</span>
            </div>

            <button
              type="button"
              className="mobile-icon-button"
              aria-label="Закрыть меню"
              onClick={closeMenu}
            >
              <X size={21} aria-hidden="true" />
            </button>
          </div>

          <nav
            className="mobile-nav"
            aria-label="Основная навигация"
          >
            <span className="mobile-nav-label">
              Рабочая область
            </span>

            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className="mobile-nav-link"
                  onClick={closeMenu}
                >
                  <Icon size={20} aria-hidden="true" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="mobile-drawer-footer">
            <NavLink
              to="/settings"
              className="mobile-nav-link"
              onClick={closeMenu}
            >
              <Settings size={20} aria-hidden="true" />
              Настройки
            </NavLink>

            {user && (
              <div className="mobile-profile">
                <div className="mobile-avatar">
                  {user.email.charAt(0).toUpperCase()}
                </div>

                <div className="mobile-profile-info">
                  <strong>{user.email}</strong>
                  <span>Мой аккаунт</span>
                </div>
              </div>
            )}

            <button
              type="button"
              className="mobile-nav-link mobile-logout"
              onClick={() => {
                closeMenu()
                onLogout()
              }}
            >
              <LogOut size={20} aria-hidden="true" />
              Выйти из аккаунта
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
