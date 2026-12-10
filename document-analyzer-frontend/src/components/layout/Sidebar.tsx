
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
  UserPlus,
} from 'lucide-react'

import './Sidebar.css'

const mainNavigation = [
  { path: '/', label: 'Обзор', icon: LayoutDashboard },
  { path: '/documents', label: 'Документы', icon: Files },
  { path: '/upload', label: 'Загрузка', icon: CloudUpload },
  { path: '/compare', label: 'Сравнение', icon: GitCompare },
  { path: '/search', label: 'Поиск', icon: Search },
]

const secondaryNavigation = [
  { path: '/settings', label: 'Настройки', icon: Settings },
  { path: '/login', label: 'Вход', icon: LogIn },
  { path: '/register', label: 'Регистрация', icon: UserPlus },
]

export function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ScanText size={23} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">SmartDoc</span>
          <span className="sidebar-brand-caption">Document AI</span>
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
            <item.icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <nav
        className="sidebar-footer"
        aria-label="Дополнительная навигация"
      >
        {secondaryNavigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="sidebar-link"
          >
            <item.icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
