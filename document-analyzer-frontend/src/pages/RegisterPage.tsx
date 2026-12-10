
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { UserPlus, ArrowRight, LoaderCircle } from 'lucide-react'

import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { authService } from '../services/auth'

import './AuthPage.css'

export function RegisterPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (isLoading) return

    setError('')

    if (password.length < 8 || password.length > 50) {
      setError('Пароль должен содержать от 8 до 50 символов')
      return
    }

    if (password !== confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    setIsLoading(true)

    try {
      await authService.register({
        email: email.trim(),
        password,
      })

      navigate('/login', {
        replace: true,
        state: {
          registered: true,
          email: email.trim(),
        },
      })
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Не удалось создать аккаунт',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Card className="auth-card" padding="lg">
        <div className="auth-icon">
          <UserPlus
            size={24}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <div className="auth-heading">
          <h1>Создайте аккаунт</h1>
          <p>
            Начните работу с автомобильными
            документами в SmartDoc.
          </p>
        </div>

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

          <div className="auth-field-group">
            <Input
              label="Пароль"
              type="password"
              autoComplete="new-password"
              placeholder="Придумайте пароль"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={50}
              required
              disabled={isLoading}
              aria-describedby="password-hint"
            />

            <span
              id="password-hint"
              className="auth-hint"
            >
              От 8 до 50 символов
            </span>
          </div>

          <Input
            label="Повторите пароль"
            type="password"
            autoComplete="new-password"
            placeholder="Введите пароль ещё раз"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
            required
            disabled={isLoading}
          />

          {error && (
            <div className="auth-error" role="alert">
              {error}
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
                Создаём аккаунт...
              </>
            ) : (
              <>
                Создать аккаунт
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        <div className="auth-footer">
          <span>Уже есть аккаунт?</span>
          <Link to="/login">Войти</Link>
        </div>
      </Card>

      <p className="auth-brand-caption">
        SmartDoc · Document Intelligence
      </p>
    </div>
  )
}
