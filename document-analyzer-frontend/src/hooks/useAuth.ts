
import { useCallback, useEffect, useState } from 'react'
import { authService } from '../services/auth'
import { ApiError } from '../services/api'

import type {
  UserLogin,
  UserResponse,
} from '../types/auth'

const TOKEN_KEY = 'smartdoc-access-token'

interface AuthSession {
  token: string
  user: UserResponse
}

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function saveToken(token: string) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token)
  } catch {
    // The current session still works.
  }
}

function removeToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Storage may be unavailable.
  }
}

export function useAuth() {
  const [session, setSession] =
    useState<AuthSession | null>(null)

  const [isRestoring, setIsRestoring] = useState(true)
  const [restoreError, setRestoreError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      const token = readToken()

      if (!token) {
        setIsRestoring(false)
        return
      }

      try {
        const user = await authService.getMe(token)

        if (!cancelled) {
          setSession({ token, user })
        }
      } catch (error) {
        if (cancelled) return

        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          removeToken()
        } else {
          setRestoreError(
            'Не удалось восстановить сессию. Попробуйте войти снова.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsRestoring(false)
        }
      }
    }

    void restoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  async function login(data: UserLogin) {
    const response = await authService.login(data)
    const token = response.access_token

    if (typeof token !== 'string' || !token) {
      throw new Error('Сервер не вернул токен авторизации')
    }

    const user = await authService.getMe(token)

    saveToken(token)
    setSession({ token, user })
    setRestoreError('')

    return user
  }

  const logout = useCallback(() => {
  removeToken()
  setSession(null)
  setRestoreError('')
}, [])

  return {
    user: session?.user ?? null,
    token: session?.token ?? null,
    isAuthenticated: session !== null,
    isRestoring,
    restoreError,
    login,
    logout,
  }
}
