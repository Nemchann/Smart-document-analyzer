
import { apiRequest } from './api'

import type {
  DocumentUploadResponse,
  DocumentListResponse,
  DocumentListParams,
  DocumentDetailResponse,
  DocumentFixRequest,
  DocumentFixResponse,
  DocumentDeleteResponse,
} from '../types/document'

export const documentService = {
  upload(token: string, file: File) {
    const formData = new FormData()

    formData.append('file', file)

    return apiRequest<DocumentUploadResponse>(
      '/api/v1/documents/',
      {
        method: 'POST',
        token,
        body: formData,
      },
    )
  },

  getList(
    token: string,
    params: DocumentListParams = {},
    signal?: AbortSignal,
  ) {
    const query = new URLSearchParams({
      page: String(params.page ?? 1),
      limit: String(params.limit ?? 20),
    })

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

  getDetail(
    token: string,
    id: string,
    signal?: AbortSignal,
  ) {
    return apiRequest<DocumentDetailResponse>(
      `/api/v1/documents/${encodeURIComponent(id)}`,
      {
        method: 'GET',
        token,
        signal,
      },
    )
  },

  fixField(
    token: string,
    id: string,
    data: DocumentFixRequest,
  ) {
    return apiRequest<DocumentFixResponse>(
      `/api/v1/documents/${encodeURIComponent(id)}/fix`,
      {
        method: 'PATCH',
        token,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    )
  },

  remove(token: string, id: string) {
    return apiRequest<DocumentDeleteResponse>(
      `/api/v1/documents/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        token,
      },
    )
  },
}
