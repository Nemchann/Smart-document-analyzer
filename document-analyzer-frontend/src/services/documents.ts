
import { apiRequest } from './api'
import type { DocumentUploadResponse } from '../types/document'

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
}
