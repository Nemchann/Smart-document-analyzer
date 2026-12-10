
const API_URL = (
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8000' : '')
).replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly details: unknown

  constructor(
    message: string,
    status: number,
    details: unknown = null,
  ) {
    super(message)

    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

interface ApiRequestOptions extends RequestInit {
  token?: string
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    token,
    headers: customHeaders,
    ...requestOptions
  } = options

  const headers = new Headers(customHeaders)

  headers.set('Accept', 'application/json')

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...requestOptions,
      headers,
    })
  } catch (error) {
    if (requestOptions.signal?.aborted) {
      throw error
    }

    throw new ApiError(
      'Не удалось подключиться к серверу. Проверьте соединение.',
      0,
    )
  }

  const data: unknown = await response
    .json()
    .catch(() => null)

  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`

    if (response.status === 401) {
      message = 'Необходима авторизация'
    } else if (response.status === 403) {
      message = 'Недостаточно прав для выполнения операции'
    } else if (response.status === 404) {
      message = 'Запрашиваемые данные не найдены'
    } else if (response.status >= 500) {
      message = 'Внутренняя ошибка сервера'
    }

    if (
      response.status < 500 &&
      data &&
      typeof data === 'object'
    ) {
      if ('detail' in data && typeof data.detail === 'string') {
        message = data.detail
      } else if (
        'message' in data &&
        typeof data.message === 'string'
      ) {
        message = data.message
      }
    }

    throw new ApiError(message, response.status, data)
  }

  return data as T
}
