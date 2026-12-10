
import { useLocation } from 'react-router'
import { Sun, Moon, Monitor, ChevronRight } from 'lucide-react'
import type { Theme } from '../../hooks/useTheme'
import { Button } from '../ui/Button'
import './Header.css'

interface HeaderProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

const pageTitles: Record<string, string> = {
  '/': 'Обзор',
  '/documents': 'Документы',
  '/upload': 'Загрузка',
  '/compare': 'Сравнение',
  '/search': 'Поиск',
  '/settings': 'Настройки',
  '/login': 'Вход',
  '/register': 'Регистрация',
}

const themeOptions = [
  { value: 'light', label: 'Светлая тема', icon: Sun },
  { value: 'dark', label: 'Тёмная тема', icon: Moon },
  { value: 'system', label: 'Системная тема', icon: Monitor },
] satisfies {
  value: Theme
  label: string
  icon: typeof Sun
}[]

export function Header({
  theme,
  onThemeChange,
}: HeaderProps) {
  const { pathname } = useLocation()

  const currentPage = pathname.startsWith('/documents/')
    ? 'Просмотр документа'
    : pageTitles[pathname] ?? 'Страница не найдена'

  return (
    <header className="header">
      <div className="header-breadcrumbs">
        <span className="header-section">
          Рабочая область
        </span>

        <ChevronRight
          size={15}
          strokeWidth={1.8}
          aria-hidden="true"
        />

        <span className="header-current-page">
          {currentPage}
        </span>
      </div>

      <div className="header-actions">
        <div
          className="header-theme-switcher"
          role="group"
          aria-label="Тема оформления"
        >
          {themeOptions.map((option) => (
            <Button
              key={option.value}
              variant="ghost"
              size="sm"
              className="header-theme-button"
              title={option.label}
              aria-label={option.label}
              aria-pressed={theme === option.value}
              onClick={() => onThemeChange(option.value)}
            >
              <option.icon
                size={17}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Button>
          ))}
        </div>
      </div>
    </header>
  )
}
