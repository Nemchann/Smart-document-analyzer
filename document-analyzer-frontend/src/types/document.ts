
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
  id: string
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

export interface DocumentDetailResponse extends DocumentListItem {
  file_path: string
  extracted_data?: Record<string, unknown> | null
  updated_at: string
}

export interface DocumentFixRequest {
  field_name: string
  new_value: unknown
  reason?: string | null
}

export interface DocumentFixResponse {
  document_id: string
  field_name: string
  old_value: unknown
  new_value: unknown
  is_corrected?: boolean
  updated_at: string
}

export interface DocumentDeleteResponse {
  id: string
  deleted?: boolean
  message?: string
}
