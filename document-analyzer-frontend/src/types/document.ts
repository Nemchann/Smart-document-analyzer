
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
