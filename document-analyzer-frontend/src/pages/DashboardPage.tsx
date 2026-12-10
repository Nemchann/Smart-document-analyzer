
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  Files,
  CheckCircle,
  ScanText,
  AlertCircle,
  Plus,
  ArrowRight,
  FileText,
  RefreshCw,
  LoaderCircle,
  FolderOpen,
  ChevronRight,
} from 'lucide-react'

import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

import {
  DocumentStatusBadge,
} from '../components/documents/DocumentStatusBadge'

import { documentService } from '../services/documents'
import { ApiError } from '../services/api'

import type {
  DocumentListItem,
  DocumentType,
} from '../types/document'

import './DashboardPage.css'

interface DashboardPageProps {
  token: string
  onUnauthorized: () => void
}

interface DashboardData {
  total: number
  completed: number
  processing: number
  failed: number
  documents: DocumentListItem[]
}

const documentTypeLabels: Record<DocumentType, string> = {
  PTS: 'ПТС',
  STS: 'СТС',
  OSAGO: 'ОСАГО',
  DIAGNOSTIC_CARD: 'Диагностическая карта',
}

export function DashboardPage({
  token,
  onUnauthorized,
}: DashboardPageProps) {
  const [data, setData] =
    useState<DashboardData | null>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      setIsLoading(true)
      setError('')

      try {
        const [all, completed, processing, failed] =
          await Promise.all([
            documentService.getList(
              token,
              { limit: 5 },
              controller.signal,
            ),
            documentService.getList(
              token,
              { limit: 1, status: 'completed' },
              controller.signal,
            ),
            documentService.getList(
              token,
              { limit: 1, status: 'processing' },
              controller.signal,
            ),
            documentService.getList(
              token,
              { limit: 1, status: 'failed' },
              controller.signal,
            ),
          ])

        if (controller.signal.aborted) return

        setData({
          total: all.total,
          completed: completed.total,
          processing: processing.total,
          failed: failed.total,
          documents: all.items,
        })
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

    void loadDashboard()

    return () => controller.abort()
  }, [token, revision, onUnauthorized])

  const statistics = [
    {
      label: 'Всего документов',
      value: data?.total,
      description: 'Все загруженные файлы',
      icon: Files,
      variant: 'neutral',
    },
    {
      label: 'Обработано',
      value: data?.completed,
      description: 'Обработка завершена',
      icon: CheckCircle,
      variant: 'success',
    },
    {
      label: 'В обработке',
      value: data?.processing,
      description: 'Ожидают результата',
      icon: ScanText,
      variant: 'info',
    },
    {
      label: 'Ошибки',
      value: data?.failed,
      description: 'Требуют внимания',
      icon: AlertCircle,
      variant: 'danger',
    },
  ]

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            Рабочее пространство
          </span>

          <h1>Обзор</h1>

          <p>
            Управляйте автомобильными документами
            и результатами анализа.
          </p>
        </div>

        <div className="dashboard-actions">
          <Button
            variant="secondary"
            disabled={isLoading}
            onClick={() => setRevision((value) => value + 1)}
            aria-label="Обновить данные"
            title="Обновить данные"
          >
            <RefreshCw size={17} aria-hidden="true" />
          </Button>

          <Link
            to="/upload"
            className="dashboard-primary"
          >
            <Plus size={19} aria-hidden="true" />
            Загрузить документ
          </Link>
        </div>
      </div>

      <div
        className="dashboard-stats"
        aria-busy={isLoading}
      >
        {statistics.map((stat) => (
          <Card
            key={stat.label}
            className="dashboard-stat"
            padding="lg"
          >
            <div className="dashboard-stat-header">
              <span>{stat.label}</span>

              <div
                className={
                  `dashboard-stat-icon dashboard-stat-icon--${stat.variant}`
                }
              >
                <stat.icon
                  size={20}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>
            </div>

            <strong className="dashboard-stat-value">
              {stat.value ?? '—'}
            </strong>

            <span className="dashboard-stat-description">
              {stat.description}
            </span>
          </Card>
        ))}
      </div>

      {error && (
        <Card className="dashboard-error" role="alert">
          <AlertCircle size={22} aria-hidden="true" />

          <div>
            <strong>
              Не удалось загрузить данные
            </strong>
            <p>{error}</p>
          </div>

          <Button
            variant="secondary"
            onClick={() => setRevision((value) => value + 1)}
          >
            Повторить
          </Button>
        </Card>
      )}

      <Card
        padding="none"
        className="dashboard-documents"
        aria-busy={isLoading}
      >
        <div className="dashboard-card-header">
          <div>
            <h2>Ваши документы</h2>
            <p>Документы в вашей рабочей области</p>
          </div>

          <Link to="/documents">
            Все документы
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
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
        ) : error && !data ? (
          <div className="dashboard-empty">
            <p>Список документов недоступен</p>
          </div>
        ) : !data?.documents.length ? (
          <div className="dashboard-empty">
            <FolderOpen size={36} aria-hidden="true" />

            <h3>Документов пока нет</h3>

            <p>
              Загрузите первый автомобильный документ,
              чтобы начать работу.
            </p>

            <Link
              to="/upload"
              className="dashboard-primary"
            >
              <Plus size={17} aria-hidden="true" />
              Загрузить документ
            </Link>
          </div>
        ) : (
          <div className="dashboard-document-list">
            {data.documents.map((document) => {
              const content = (
                <>
                  <div className="dashboard-file-icon">
                    <FileText size={22} aria-hidden="true" />
                  </div>

                  <div className="dashboard-file-info">
                    <strong>{document.filename}</strong>

                    <span>
                      {document.document_type
                        ? documentTypeLabels[document.document_type]
                        : 'Тип не определён'}
                    </span>
                  </div>

                  <DocumentStatusBadge
                    status={document.status}
                  />
                </>
              )

              return typeof document.id === 'string' ? (
                <Link
                  key={document.id}
                  to={`/documents/${document.id}`}
                  className="dashboard-document-row"
                >
                  {content}
                  <ChevronRight
                    size={17}
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <div
                  key={document.id}
                  className="dashboard-document-row"
                >
                  {content}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
