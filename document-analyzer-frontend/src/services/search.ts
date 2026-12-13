
import { apiRequest } from './api'
import type { DocumentListItem } from '../types/document'

export const searchService = {
  searchDocuments(
    token: string,
    query: string,
    limit = 10,
    signal?: AbortSignal,
  ) {
    const params = new URLSearchParams({
      query: query.trim(),
      limit: String(limit),
    })

    return apiRequest<DocumentListItem[]>(
      `/api/v1/search/documents?${params.toString()}`,
      {
        method: 'GET',
        token,
        signal,
      },
    )
  },
}
