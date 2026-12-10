
import { apiRequest } from './api'

import type {
  DocumentUploadResponse,
  DocumentListResponse,
  DocumentListParams,
} from '../types/document'

export const documentService = {
  upload(file: File, token: string) {
    const formData = new FormData()

    formData.append('file', file)

    return apiRequest<DocumentUploadResponse>(
      '/api/v1/documents/',
      {
        method: 'POST',
        body: formData,
        token,
      },
    )
  },

  getList(
    token: string,
    params: DocumentListParams = {},
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams()

    query.set('page', String(params.page ?? 1))
    query.set('limit', String(params.limit ?? 20))

    if (params.status) {
      query.set('status', params.status)
    }

    return apiRequest<DocumentListResponse>(
      `/api/v1/documents/?${query.toString()}`,
      {
        method: 'GET',
        token,
        signal,
      },
    )
  },
}
