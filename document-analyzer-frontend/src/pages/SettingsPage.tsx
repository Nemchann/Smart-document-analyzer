
import {
  UserCircle,
  Mail,
  CalendarDays,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
  CheckCircle,
  Palette,
  ScanText,
  LogOut,
  Info,
  ArrowRight,
} from 'lucide-react'

import { Link } from 'react-router'

import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

import { formatDocumentDate } from '../utils/document'

import type { UserResponse } from '../types/auth'
import type { Theme } from '../hooks/useTheme'

import './DashboardPage.css'
import './SettingsPage.css'

interface SettingsPageProps {
  user: UserResponse
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onLogout: () => void
}

const themeOptions = [
  {
    value: 'light',
    title: 'Светлая',
    description: 'Светлый интерфейс',
    icon: Sun,
  },
  {
    value: 'dark',
    title: 'Тёмная',
    description: 'Тёмный интерфейс',
    icon: Moon,
  },
  {
    value: 'system',
    title: 'Системная',
    description: 'Как на устройстве',
    icon: Monitor,
  },
] as const

export function SettingsPage({
  user,
  theme,
  onThemeChange,
  onLogout,
}: SettingsPageProps) {
  const avatarLetter =
    user.email.charAt(0).toUpperCase() || 'U'

  return (
    <div className="settings-page">
      <div className="dashboard-heading">
        <div>
          <h1>Настройки</h1>
          <p>
            Управляйте аккаунтом и параметрами
            рабочего пространства.
          </p>
        </div>
      </div>

      {/* Profile */}

      <Card padding="lg" className="settings-card">
        <div className="settings-section-heading">
          <UserCircle size={23} aria-hidden="true" />

          <div>
            <h2>Мой профиль</h2>
            <p>Информация о вашей учётной записи.</p>
          </div>
        </div>

        <div className="settings-profile">
          <div
            className="settings-avatar"
            aria-hidden="true"
          >
            {avatarLetter}
          </div>

          <div className="settings-profile-info">
            <h3>{user.email}</h3>
            <p>Пользователь SmartDoc</p>
          </div>

          <Badge variant="success">
            Авторизован
          </Badge>
        </div>

        <div className="settings-metadata">
          <div className="settings-metadata-item">
            <Mail size={19} aria-hidden="true" />

            <div>
              <span>Электронная почта</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="settings-metadata-item">
            <CalendarDays size={19} aria-hidden="true" />

            <div>
              <span>Дата регистрации</span>
              <strong>
                {formatDocumentDate(user.created_at)}
              </strong>
            </div>
          </div>

          <div className="settings-metadata-item">
            <ShieldCheck size={19} aria-hidden="true" />

            <div>
              <span>Тип аккаунта</span>
              <strong>Пользователь</strong>
            </div>
          </div>

          <div className="settings-metadata-item">
            <UserCircle size={19} aria-hidden="true" />

            <div>
              <span>Идентификатор аккаунта</span>
              <strong className="settings-uuid">
                {user.id}
              </strong>
            </div>
          </div>
        </div>
      </Card>

      {/* Appearance */}

      <Card padding="lg" className="settings-card">
        <div className="settings-section-heading">
          <Palette size={23} aria-hidden="true" />

          <div>
            <h2>Внешний вид</h2>
            <p>
              Настройте оформление приложения
              под свои предпочтения.
            </p>
          </div>
        </div>

        <div
          className="settings-theme-grid"
          role="group"
          aria-label="Тема оформления"
        >
          {themeOptions.map((option) => {
            const Icon = option.icon
            const isSelected = theme === option.value

            return (
              <button
                type="button"
                key={option.value}
                className="settings-theme-option"
                aria-pressed={isSelected}
                onClick={() =>
                  onThemeChange(option.value)
                }
              >
                <div
                  className={
                    `settings-theme-preview ` +
                    `settings-theme-preview--${option.value}`
                  }
                  aria-hidden="true"
                >
                  <div className="settings-preview-sidebar">
                    <div className="settings-preview-logo" />

                    <div className="settings-preview-nav">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>

                  <div className="settings-preview-workspace">
                    <div className="settings-preview-header" />

                    <div className="settings-preview-content">
                      <div className="settings-preview-title" />

                      <div className="settings-preview-stats">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>

                      <div className="settings-preview-list">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="settings-theme-info">
                  <Icon size={20} aria-hidden="true" />

                  <div>
                    <strong>{option.title}</strong>
                    <span>{option.description}</span>
                  </div>

                  {isSelected && (
                    <CheckCircle
                      size={18}
                      className="settings-theme-check"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <div className="settings-hint">
          <Info size={17} aria-hidden="true" />

          <span>
            Тема сохраняется автоматически.
            В системном режиме оформление меняется
            вместе с настройками устройства.
          </span>
        </div>
      </Card>

      {/* Application */}

      <Card padding="lg" className="settings-card">
        <div className="settings-section-heading">
          <ScanText size={23} aria-hidden="true" />

          <div>
            <h2>О приложении</h2>
            <p>Информация о рабочем пространстве.</p>
          </div>
        </div>

        <div className="settings-app-info">
          <h3>SmartDoc · Document AI</h3>

          <p>
            Система распознавания и анализа
            автомобильных документов.
            Загружайте документы, просматривайте
            результаты обработки, выполняйте поиск
            и сравнивайте извлечённые данные.
          </p>

          <Link
            to="/documents"
            className="settings-app-link"
          >
            Перейти к документам
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="settings-hint">
          <Info size={17} aria-hidden="true" />

          <span>
            Результаты автоматической обработки
            необходимо проверять перед использованием.
          </span>
        </div>
      </Card>

      {/* Session */}

      <Card padding="lg" className="settings-card">
        <div className="settings-session">
          <div className="settings-section-heading">
            <ShieldCheck size={23} aria-hidden="true" />

            <div>
              <h2>Сеанс пользователя</h2>

              <p>
                Завершите текущий сеанс работы
                с приложением.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="settings-logout"
            onClick={onLogout}
          >
            <LogOut size={18} aria-hidden="true" />
            Выйти из аккаунта
          </button>
        </div>
      </Card>

      <footer className="settings-footer">
        SmartDoc · 2026
      </footer>
    </div>
  )
}
