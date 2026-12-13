
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import {
  ArrowLeft,
  FileText,
  RefreshCw,
  ScanText,
  Pencil,
  Trash2,
  LoaderCircle,
  AlertCircle,
  Save,
  X,
} from 'lucide-react'

import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

import {
  DocumentStatusBadge,
} from '../components/documents/DocumentStatusBadge'

import { documentService } from '../services/documents'
import { ApiError } from '../services/api'

import {
  documentTypeLabels,
  getFieldLabel,
  formatFieldValue,
  formatDocumentDate,
} from '../utils/document'

import type {
  DocumentDetailResponse,
} from '../types/document'

import './DashboardPage.css'
import './DocumentDetailPage.css'

interface DocumentDetailPageProps {
  id: string
  token: string
  onUnauthorized: () => void
}

interface FieldEditor {
  key: string
  value: string
  reason: string
  isJson: boolean
}

export function DocumentDetailPage({
  id,
  token,
  onUnauthorized,
}: DocumentDetailPageProps) {
  const navigate = useNavigate()

  const [document, setDocument] =
    useState<DocumentDetailResponse | null>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  const [editor, setEditor] =
    useState<FieldEditor | null>(null)

  const [busy, setBusy] =
    useState<'save' | 'delete' | null>(null)

  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

 

  useEffect(() => {
    const controller = new AbortController()

    let timer: ReturnType<typeof setTimeout> | undefined

    

    async function loadDocument() {
      try {
        const response = await documentService.getDetail(
          token,
          id,
          controller.signal,
        )

        if (controller.signal.aborted) return

        setDocument(response)
        setError('')

        if (response.status === 'processing') {
          timer = setTimeout(() => {
            void loadDocument()
          }, 3000)
        }
      } catch (error) {
        if (controller.signal.aborted) return

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          onUnauthorized()
          return
        }

        setError(
          error instanceof Error
            ? error.message
            : 'Не удалось получить документ',
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadDocument()

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [id, token, revision, onUnauthorized])

  function refreshDocument() {
  setIsLoading(true)
  setError('')
  setRevision((value) => value + 1)
}

  function startEditing(key: string, value: unknown) {
    setActionError('')
    setSuccess('')
    setConfirmDelete(false)

    const isJson = typeof value !== 'string'

    setEditor({
      key,
      value: isJson
        ? JSON.stringify(value, null, 2) ?? 'null'
        : value,
      reason: '',
      isJson,
    })
  }

  async function saveField() {
    if (!editor || busy || isLoading) return

    setActionError('')
    setSuccess('')

    let newValue: unknown = editor.value

    if (editor.isJson) {
      try {
        newValue = JSON.parse(editor.value)
      } catch {
        setActionError('Введите корректное JSON-значение')
        return
      }
    }

    setBusy('save')

    try {
      await documentService.fixField(token, id, {
        field_name: editor.key,
        new_value: newValue,
        reason: editor.reason.trim() || null,
      })

      setSuccess('Изменения успешно сохранены')
      setEditor(null)

      refreshDocument()
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        onUnauthorized()
        return
      }

      setActionError(
        error instanceof Error
          ? error.message
          : 'Не удалось сохранить изменения',
      )
    } finally {
      setBusy(null)
    }
  }

  async function deleteDocument() {
    if (!confirmDelete || busy || isLoading) return

    setBusy('delete')
    setActionError('')
    setSuccess('')

    try {
      const result = await documentService.remove(token, id)

      if (result.deleted === false) {
        throw new Error('Сервер не подтвердил удаление')
      }

      navigate('/documents', { replace: true })
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        onUnauthorized()
        return
      }

      setActionError(
        error instanceof Error
          ? error.message
          : 'Не удалось удалить документ',
      )
    } finally {
      setBusy(null)
    }
  }

  if (!document) {
    return (
      <div className="detail-page">
        <Link to="/documents" className="detail-back">
          <ArrowLeft size={17} />
          Все документы
        </Link>

        <Card padding="lg">
          <div className="dashboard-empty">
            {isLoading ? (
              <>
                <LoaderCircle
                  size={28}
                  className="auth-spinner"
                />
                <p>Загружаем документ...</p>
              </>
            ) : (
              <>
                <AlertCircle size={32} />
                <h3>Не удалось открыть документ</h3>
                <p>{error}</p>

                <Button
                  variant="secondary"
                  onClick={refreshDocument}
                >
                  Повторить
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    )
  }

  const extractedData = document.extracted_data ?? {}

const rawOcrText = extractedData.raw_ocr_text

const hasRawOcrText = Object.prototype.hasOwnProperty.call(
  extractedData,
  'raw_ocr_text',
)

const fields = Object.entries(extractedData).filter(
  ([key]) => key !== 'raw_ocr_text',
)

  const isProcessing = document.status === 'processing'
  const canEdit = document.status === 'completed'

  return (
    <div className="detail-page">
      <Link to="/documents" className="detail-back">
        <ArrowLeft size={17} />
        Все документы
      </Link>

      <div className="dashboard-heading">
        <div>
          <h1>Карточка документа</h1>
          <p>Информация и результаты обработки документа.</p>
        </div>

        <div className="dashboard-actions">
          <Button
            variant="secondary"
            disabled={isLoading || busy !== null}
            onClick={refreshDocument}
          >
            <RefreshCw size={17} />
            Обновить
          </Button>
        </div>
      </div>

      {(error || actionError) && (
        <div className="detail-notice detail-notice-error" role="alert">
          <AlertCircle size={19} />
          <span>{actionError || error}</span>
        </div>
      )}

      {success && (
        <div className="detail-notice detail-notice-success" role="status">
          {success}
        </div>
      )}

      <Card padding="lg" className="detail-card">
        <div className="detail-document-header">
          <div className="detail-file-icon">
            <FileText size={28} />
          </div>

          <div className="detail-file-info">
            <h2>{document.filename}</h2>
            <p>
              {document.document_type
                ? documentTypeLabels[document.document_type]
                : 'Тип документа не определён'}
            </p>
          </div>

          <DocumentStatusBadge status={document.status} />
        </div>

        <div className="detail-metadata">
          <div>
            <span>Дата загрузки</span>
            <strong>
              {formatDocumentDate(document.created_at)}
            </strong>
          </div>

          <div>
            <span>Последнее обновление</span>
            <strong>
              {formatDocumentDate(document.updated_at)}
            </strong>
          </div>

          <div>
            <span>Оценка качества</span>
            <strong>
              {document.quality_score ?? 'Нет оценки'}
            </strong>
          </div>

          <div>
            <span>Идентификатор документа</span>
            <strong className="detail-uuid">
              {document.id}
            </strong>
          </div>
        </div>
      </Card>

      <Card padding="lg" className="detail-card">
        <div className="detail-section-heading">
          <ScanText size={22} />
          <div>
            <h2>Результаты распознавания</h2>
            <p>Просмотр и корректировка извлечённых данных.</p>
          </div>
        </div>

        {isProcessing ? (
          <div className="dashboard-empty" role="status">
            <LoaderCircle
              size={32}
              className="auth-spinner"
            />
            <h3>Документ обрабатывается</h3>
            <p>
              Статус обновляется автоматически.
              Вы можете вернуться к документу позже.
            </p>
          </div>
        ) : document.status === 'failed' ? (
          <div className="dashboard-empty">
            <AlertCircle size={32} />
            <h3>Ошибка обработки</h3>
            <p>Попробуйте загрузить документ повторно.</p>

            <Link to="/upload" className="dashboard-primary">
              Загрузить документ
            </Link>
          </div>
        ) : fields.length === 0 ? (
          <div className="dashboard-empty">
            <ScanText size={32} />
            <h3>Нет распознанных данных</h3>
            <p>Сервер пока не предоставил результаты.</p>
          </div>
        ) : (
          <>
            <div className="detail-notice detail-notice-info">
  <AlertCircle size={18} />
  <span>
    Структурированные поля могут содержать эталонные
    или демонстрационные значения. Проверяйте данные
    по оригиналу документа.
  </span>
</div>

            <div className="detail-fields">
              {fields.map(([key, value]) => (
                <div className="detail-field" key={key}>
                  {editor?.key === key ? (
                    <form
                      className="detail-editor"
                      onSubmit={(event) => {
                        event.preventDefault()
                        void saveField()
                      }}
                    >
                      <h3>{getFieldLabel(key)}</h3>

                      <label className="detail-editor-label">
                        Новое значение
                        <textarea
                          rows={editor.isJson ? 4 : 2}
                          value={editor.value}
                          disabled={busy !== null}
                          onChange={(event) =>
                            setEditor({
                              ...editor,
                              value: event.target.value,
                            })
                          }
                        />
                      </label>

                      {editor.isJson && (
                        <p className="detail-editor-hint">
                          Сохраните корректный формат JSON.
                        </p>
                      )}

                      <Input
                        label="Причина исправления (необязательно)"
                        value={editor.reason}
                        disabled={busy !== null}
                        placeholder="Например, ошибка распознавания"
                        onChange={(event) =>
                          setEditor({
                            ...editor,
                            reason: event.target.value,
                          })
                        }
                      />

                      <div className="detail-editor-actions">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={busy !== null}
                          onClick={() => {
                            setEditor(null)
                            setActionError('')
                          }}
                        >
                          <X size={16} />
                          Отмена
                        </Button>

                        <Button
                          type="submit"
                          disabled={busy !== null || isLoading}
                        >
                          {busy === 'save' ? (
                            <LoaderCircle
                              size={16}
                              className="auth-spinner"
                            />
                          ) : (
                            <Save size={16} />
                          )}

                          Сохранить
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="detail-field-content">
                        <span>{getFieldLabel(key)}</span>

                        <pre>{formatFieldValue(value)}</pre>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={
                          !canEdit ||
                          busy !== null ||
                          isLoading ||
                          editor !== null ||
                          confirmDelete
                        }
                        aria-label={`Изменить ${getFieldLabel(key)}`}
                        title={`Изменить ${getFieldLabel(key)}`}
                        onClick={() => startEditing(key, value)}
                      >
                        <Pencil size={17} />
                      </Button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      
        
{document.status === 'completed' && hasRawOcrText && (
  <Card padding="lg" className="detail-card">
    <div className="detail-section-heading">
      <ScanText size={22} />

      <div>
        <h2>Исходный текст OCR</h2>
        <p>
          Необработанный результат распознавания PaddleOCR.
        </p>
      </div>
    </div>

    <pre className="detail-raw-text">
      {typeof rawOcrText === 'string' && rawOcrText.trim()
        ? rawOcrText
        : 'Не удалось распознать текст документа.'}
    </pre>

    <p className="detail-editor-hint">
      Распознанный текст может содержать ошибки
      и не является подтверждением подлинности документа.
    </p>
  </Card>
)}

<Card padding="lg" className="detail-card">
  <div className="detail-delete-heading">
          <div>
            <h2>Управление документом</h2>
            <p>
              Удаление файла и связанных результатов обработки.
            </p>
          </div>

          {!confirmDelete && (
            <button
              type="button"
              className="detail-danger-button"
              disabled={
                isProcessing ||
                busy !== null ||
                isLoading ||
                editor !== null
              }
              onClick={() => {
                setConfirmDelete(true)
                setSuccess('')
                setActionError('')
              }}
            >
              <Trash2 size={17} />
              Удалить документ
            </button>
          )}
        </div>

        {isProcessing && (
          <p className="detail-editor-hint">
            Удаление будет доступно после завершения обработки.
          </p>
        )}

        {confirmDelete && (
          <div className="detail-delete-confirmation">
            <h3>Удалить этот документ?</h3>

            <p>
              Документ «{document.filename}» будет удалён.
              Отменить это действие невозможно.
            </p>

            <div className="detail-editor-actions">
              <Button
                variant="secondary"
                disabled={busy !== null}
                onClick={() => {
                  setConfirmDelete(false)
                  setActionError('')
                }}
              >
                Отмена
              </Button>

              <button
                type="button"
                className="detail-danger-button"
                disabled={
                  busy !== null ||
                  isLoading ||
                  isProcessing
                }
                onClick={() => void deleteDocument()}
              >
                {busy === 'delete' ? (
                  <LoaderCircle
                    size={17}
                    className="auth-spinner"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                Подтвердить удаление
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
