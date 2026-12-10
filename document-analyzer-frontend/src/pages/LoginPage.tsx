
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import {
  LogIn,
  LogOut,
  ArrowRight,
  LoaderCircle,
  CheckCircle,
  UserCircle,
} from 'lucide-react'

import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import type { useAuth } from '../hooks/useAuth'

import './AuthPage.css'

interface LoginPageProps {
  auth: ReturnType<typeof useAuth>
}

export function LoginPage({ auth }: LoginPageProps) {
  const location = useLocation()

  const registrationState = location.state as {
    registered?: boolean
    email?: string
  } | null

  const [email, setEmail] = useState(
    registrationState?.email ?? '',
  )

  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (isLoading || auth.isRestoring) return

    setError('')
    setIsLoading(true)

    try {
      await auth.login({
        email: email.trim(),
        password,
      })

      setPassword('')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Не удалось войти в аккаунт',
      )
    } finally {
      setIsLoading(false)
    }
  }

  if (auth.isRestoring) {
    return (
      <div className="auth-page">
        <LoaderCircle
          size={28}
          className="auth-spinner"
          aria-hidden="true"
        />
        <p role="status">Восстанавливаем сессию...</p>
      </div>
    )
  }

  if (auth.user) {
    return (
      <div className="auth-page">
        <Card className="auth-card" padding="lg">
          <div className="auth-icon">
            <UserCircle size={26} aria-hidden="true" />
          </div>

          <div className="auth-heading">
            <h1>Вы вошли в аккаунт</h1>
            <p>Ваш профиль успешно загружен с сервера.</p>
          </div>

          <div className="auth-success" role="status">
            <CheckCircle size={18} aria-hidden="true" />
            Авторизация успешна
          </div>

          <div className="auth-profile">
            <span className="auth-hint">
              Электронная почта
            </span>
            <strong>{auth.user.email}</strong>

            <span className="auth-hint">
              Идентификатор пользователя
            </span>
            <span>{auth.user.id}</span>
          </div>

          <Link className="auth-link-button" to="/upload">
            Перейти к загрузке
            <ArrowRight size={17} aria-hidden="true" />
          </Link>

          <Button
            variant="secondary"
            onClick={auth.logout}
          >
            <LogOut size={17} aria-hidden="true" />
            Выйти из аккаунта
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <Card className="auth-card" padding="lg">
        <div className="auth-icon">
          <LogIn size={24} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <div className="auth-heading">
          <h1>Вход в аккаунт</h1>
          <p>
            Войдите, чтобы продолжить работу
            с автомобильными документами.
          </p>
        </div>

        {registrationState?.registered && (
          <div className="auth-success" role="status">
            <CheckCircle size={18} aria-hidden="true" />
            Аккаунт успешно создан. Теперь войдите.
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          aria-busy={isLoading}
        >
          <Input
            label="Электронная почта"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={isLoading}
          />

          <Input
            label="Пароль"
            type="password"
            autoComplete="current-password"
            placeholder="Введите пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={isLoading}
          />

          {(error || auth.restoreError) && (
            <div className="auth-error" role="alert">
              {error || auth.restoreError}
            </div>
          )}

          <Button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="auth-spinner"
                  aria-hidden="true"
                />
                Выполняем вход...
              </>
            ) : (
              <>
                Войти в аккаунт
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        <div className="auth-footer">
          <span>Нет аккаунта?</span>
          <Link to="/register">Зарегистрироваться</Link>
        </div>
      </Card>

      <p className="auth-brand-caption">
        SmartDoc · Document Intelligence
      </p>
    </div>
  )
}
