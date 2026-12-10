
import { Link, NavLink } from 'react-router'

import {
  ScanText,
  LayoutDashboard,
  Files,
  CloudUpload,
  GitCompare,
  Search,
  Settings,
  LogIn,
  LogOut,
  UserPlus,
} from 'lucide-react'

import type { UserResponse } from '../../types/auth'

import './Sidebar.css'

interface SidebarProps {
  user: UserResponse | null
  onLogout: () => void
}

const mainNavigation = [
  { path: '/', label: 'Обзор', icon: LayoutDashboard },
  { path: '/documents', label: 'Документы', icon: Files },
  { path: '/upload', label: 'Загрузка', icon: CloudUpload },
  { path: '/compare', label: 'Сравнение', icon: GitCompare },
  { path: '/search', label: 'Поиск', icon: Search },
]

export function Sidebar({
  user,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ScanText
            size={23}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">
            SmartDoc
          </span>

          <span className="sidebar-brand-caption">
            Document AI
          </span>
        </div>
      </Link>

      <nav
        className="sidebar-navigation"
        aria-label="Основная навигация"
      >
        <span className="sidebar-section-label">
          Рабочая область
        </span>

        {mainNavigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className="sidebar-link"
          >
            <item.icon
              size={19}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <nav
        className="sidebar-footer"
        aria-label="Управление аккаунтом"
      >
        <NavLink
          to="/settings"
          className="sidebar-link"
        >
          <Settings size={19} aria-hidden="true" />
          <span>Настройки</span>
        </NavLink>

        {user ? (
          <>
            <div className="sidebar-profile">
              <div
                className="sidebar-avatar"
                aria-hidden="true"
              >
                {user.email.charAt(0).toUpperCase()}
              </div>

              <div className="sidebar-profile-info">
                <strong title={user.email}>
                  {user.email}
                </strong>

                <span>Мой аккаунт</span>
              </div>
            </div>

            <button
              type="button"
              className="sidebar-link sidebar-logout"
              onClick={onLogout}
            >
              <LogOut size={19} aria-hidden="true" />
              <span>Выйти из аккаунта</span>
            </button>
          </>
        ) : (
          <>
            <NavLink
              to="/login"
              className="sidebar-link"
            >
              <LogIn size={19} aria-hidden="true" />
              <span>Вход</span>
            </NavLink>

            <NavLink
              to="/register"
              className="sidebar-link"
            >
              <UserPlus size={19} aria-hidden="true" />
              <span>Регистрация</span>
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  )
}
