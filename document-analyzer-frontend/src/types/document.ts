
export type DocumentStatus =
  | 'processing'
  | 'completed'
  | 'failed'

export type DocumentType =
  | 'PTS'
  | 'STS'
  | 'OSAGO'
  | 'DIAGNOSTIC_CARD'

export interface DocumentUploadResponse {
  id: string
  filename: string
  document_type: DocumentType | null
  status: DocumentStatus
  created_at: string
}

export interface DocumentListItem {
  id: string | number
  filename: string
  document_type: DocumentType | null
  status: DocumentStatus
  created_at: string
  quality_score?: number | null
}

export interface DocumentListResponse {
  items: DocumentListItem[]
  total: number
  page: number
  limit: number
  pages: number
}

export interface DocumentListParams {
  page?: number
  limit?: number
  status?: DocumentStatus
}
