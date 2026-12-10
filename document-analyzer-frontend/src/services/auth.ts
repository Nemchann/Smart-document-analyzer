
import { apiRequest } from './api'

import type {
  UserRegister,
  UserLogin,
  UserResponse,
  TokenResponse,
} from '../types/auth'

export const authService = {
  register(data: UserRegister) {
    return apiRequest<UserResponse>(
      '/api/v1/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    )
  },

  login(data: UserLogin) {
    return apiRequest<TokenResponse>(
      '/api/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    )
  },

  getMe(token: string) {
    return apiRequest<UserResponse>(
      '/api/v1/auth/me',
      {
        method: 'GET',
        token,
      },
    )
  },
}
