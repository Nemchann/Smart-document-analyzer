
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  Plus,
  RefreshCw,
  FileText,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

import {
  DocumentStatusBadge,
} from '../components/documents/DocumentStatusBadge'

import { documentService } from '../services/documents'
import { ApiError } from '../services/api'

import type {
  DocumentListResponse,
  DocumentStatus,
  DocumentType,
} from '../types/document'

import './DashboardPage.css'
import './DocumentsPage.css'

interface DocumentsPageProps {
  token: string
  onUnauthorized: () => void
}

type StatusFilter = 'all' | DocumentStatus

const PAGE_SIZE = 10

const filters: {
  value: StatusFilter
  label: string
}[] = [
  { value: 'all', label: 'Все документы' },
  { value: 'completed', label: 'Обработаны' },
  { value: 'processing', label: 'В обработке' },
  { value: 'failed', label: 'Ошибки' },
]

const documentTypeLabels: Record<DocumentType, string> = {
  PTS: 'ПТС',
  STS: 'СТС',
  OSAGO: 'ОСАГО',
  DIAGNOSTIC_CARD: 'Диагностическая карта',
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function DocumentsPage({
  token,
  onUnauthorized,
}: DocumentsPageProps) {
  const [data, setData] =
    useState<DocumentListResponse | null>(null)

  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<StatusFilter>('all')
  const [revision, setRevision] = useState(0)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDocuments() {
      setIsLoading(true)
      setError('')
      setData(null)

      try {
        const response = await documentService.getList(
          token,
          {
            page,
            limit: PAGE_SIZE,
            status: status === 'all' ? undefined : status,
          },
          controller.signal,
        )

        if (controller.signal.aborted) return

        const lastPage = Math.max(1, response.pages)

        if (page > lastPage) {
          setPage(lastPage)
          return
        }

        setData(response)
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
            : 'Не удалось загрузить документы',
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadDocuments()

    return () => controller.abort()
  }, [token, page, status, revision, onUnauthorized])

  function changeFilter(value: StatusFilter) {
    setStatus(value)
    setPage(1)
  }

  return (
    <div className="documents-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            Рабочее пространство
          </span>

          <h1>Документы</h1>

          <p>
            Управляйте загруженными документами
            и отслеживайте результаты обработки.
          </p>
        </div>

        <div className="dashboard-actions">
          <Button
            variant="secondary"
            disabled={isLoading}
            aria-label="Обновить список"
            title="Обновить список"
            onClick={() => setRevision((value) => value + 1)}
          >
            <RefreshCw size={17} aria-hidden="true" />
          </Button>

          <Link to="/upload" className="dashboard-primary">
            <Plus size={19} aria-hidden="true" />
            Загрузить документ
          </Link>
        </div>
      </div>

      <Card
        padding="none"
        className="documents-card"
        aria-busy={isLoading}
      >
        <div
          className="documents-filters"
          role="group"
          aria-label="Фильтрация по статусу"
        >
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className="documents-filter"
              aria-pressed={status === filter.value}
              onClick={() => changeFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="dashboard-empty" role="status">
            <LoaderCircle
              size={28}
              className="auth-spinner"
              aria-hidden="true"
            />
            <p>Загружаем документы...</p>
          </div>
        ) : error ? (
          <div className="dashboard-empty" role="alert">
            <AlertCircle size={32} aria-hidden="true" />

            <h3>Не удалось загрузить документы</h3>

            <p>{error}</p>

            <Button
              variant="secondary"
              onClick={() => setRevision((value) => value + 1)}
            >
              Повторить
            </Button>
          </div>
        ) : !data?.items.length ? (
          <div className="dashboard-empty">
            <FolderOpen size={36} aria-hidden="true" />

            <h3>
              {status === 'all'
                ? 'Документов пока нет'
                : 'Ничего не найдено'}
            </h3>

            <p>
              {status === 'all'
                ? 'Загрузите первый документ для начала работы.'
                : 'Нет документов с выбранным статусом.'}
            </p>

            {status === 'all' ? (
              <Link
                to="/upload"
                className="dashboard-primary"
              >
                <Plus size={17} aria-hidden="true" />
                Загрузить документ
              </Link>
            ) : (
              <Button
                variant="secondary"
                onClick={() => changeFilter('all')}
              >
                Сбросить фильтр
              </Button>
            )}
          </div>
        ) : (
          
<div className="documents-table-scroll">
  <div className="documents-mobile-list">
    {data.items.map((document) => (
      <Link
        key={document.id}
        to={`/documents/${document.id}`}
        className="documents-mobile-card"
      >
        <div className="documents-mobile-header">
          <div className="dashboard-file-icon">
            <FileText size={22} aria-hidden="true" />
          </div>

          <div className="documents-mobile-info">
            <strong>{document.filename}</strong>

            <span>
              {document.document_type
                ? documentTypeLabels[document.document_type]
                : 'Тип не определён'}
            </span>
          </div>

          <ChevronRight
            size={18}
            aria-hidden="true"
          />
        </div>

        <div className="documents-mobile-meta">
          <DocumentStatusBadge
            status={document.status}
          />

          <span>
            {dateFormatter.format(
              new Date(document.created_at),
            )}
          </span>
        </div>
      </Link>
    ))}
  </div>

            <table className="documents-table">
              <thead>
                <tr>
                  <th scope="col">Название документа</th>
                  <th scope="col">Тип</th>
                  <th scope="col">Статус</th>
                  <th scope="col">Дата загрузки</th>
                  <th scope="col">Действие</th>
                </tr>
              </thead>

              <tbody>
                {data.items.map((document) => (
                  <tr key={document.id}>
                    <td>
                      <Link
                        className="documents-file"
                        to={`/documents/${document.id}`}
                      >
                        <div className="dashboard-file-icon">
                          <FileText size={21} aria-hidden="true" />
                        </div>

                        <span title={document.filename}>
                          {document.filename}
                        </span>
                      </Link>
                    </td>

                    <td>
                      {document.document_type
                        ? documentTypeLabels[document.document_type]
                        : 'Не определён'}
                    </td>

                    <td>
                      <DocumentStatusBadge
                        status={document.status}
                      />
                    </td>

                    <td>
                      {dateFormatter.format(
                        new Date(document.created_at),
                      )}
                    </td>

                    <td>
                      <Link
                        className="documents-open-link"
                        to={`/documents/${document.id}`}
                        aria-label={`Открыть ${document.filename}`}
                        title="Открыть документ"
                      >
                        <ChevronRight
                          size={20}
                          aria-hidden="true"
                        />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && !isLoading && !error && (
          <div className="documents-pagination">
            <span>Всего документов: {data.total}</span>

            <div className="documents-pagination-controls">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                aria-label="Предыдущая страница"
                onClick={() => setPage((value) => value - 1)}
              >
                <ChevronLeft size={17} aria-hidden="true" />
              </Button>

              <span>
                {page} / {Math.max(1, data.pages)}
              </span>

              <Button
                variant="secondary"
                size="sm"
                disabled={page >= data.pages}
                aria-label="Следующая страница"
                onClick={() => setPage((value) => value + 1)}
              >
                <ChevronRight size={17} aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
