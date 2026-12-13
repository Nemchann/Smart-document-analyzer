
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  GitCompare,
  FileText,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  MinusCircle,
  LoaderCircle,
  ArrowRight,
  Info,
  Download,
} from 'lucide-react'

import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

import { documentService } from '../services/documents'
import { ApiError } from '../services/api'

import {
  compareDocuments,
  type ComparisonResult,
  type ComparisonStatus,
} from '../utils/compare'

import {
  documentTypeLabels,
  getFieldLabel,
  formatFieldValue,
} from '../utils/document'

import type {
  DocumentListItem,
  DocumentDetailResponse,
} from '../types/document'

import './DashboardPage.css'
import './ComparePage.css'

interface ComparePageProps {
  token: string
  onUnauthorized: () => void
}

interface ComparisonRequest {
  leftId: string
  rightId: string
}

interface ComparisonData {
  left: DocumentDetailResponse
  right: DocumentDetailResponse
  result: ComparisonResult
}

const statusLabels: Record<ComparisonStatus, string> = {
  match: 'Совпадает',
  mismatch: 'Расхождение',
  missing: 'Нет данных',
}

export function ComparePage({
  token,
  onUnauthorized,
}: ComparePageProps) {
  const [documents, setDocuments] =
    useState<DocumentListItem[]>([])

  const [leftId, setLeftId] = useState('')
  const [rightId, setRightId] = useState('')

  const [revision, setRevision] = useState(0)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [request, setRequest] =
    useState<ComparisonRequest | null>(null)

  const [comparison, setComparison] =
    useState<ComparisonData | null>(null)

  const [isComparing, setIsComparing] = useState(false)
  const [compareError, setCompareError] = useState('')

  const [onlyDifferences, setOnlyDifferences] =
    useState(false)

  // Загружаем обработанные документы пользователя.

  useEffect(() => {
    const controller = new AbortController()

    async function loadDocuments() {
      setIsLoading(true)
      setLoadError('')

      try {
        const firstPage = await documentService.getList(
          token,
          {
            page: 1,
            limit: 100,
            status: 'completed',
          },
          controller.signal,
        )

        const items = [...firstPage.items]

        for (
          let page = 2;
          page <= firstPage.pages;
          page++
        ) {
          if (controller.signal.aborted) return

          const response = await documentService.getList(
            token,
            {
              page,
              limit: 100,
              status: 'completed',
            },
            controller.signal,
          )

          items.push(...response.items)
        }

        if (controller.signal.aborted) return

        const uniqueDocuments = Array.from(
          new Map(
            items.map((document) => [
              document.id,
              document,
            ]),
          ).values(),
        )

        setDocuments(uniqueDocuments)
      } catch (error) {
        if (controller.signal.aborted) return

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          onUnauthorized()
          return
        }

        setLoadError(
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
  }, [token, revision, onUnauthorized])

  // Получаем актуальные данные обоих документов.

  useEffect(() => {
    if (!request) return

    const controller = new AbortController()

    async function runComparison(
      selection: ComparisonRequest,
    ) {
      setIsComparing(true)
      setCompareError('')
      setComparison(null)

      try {
        const [left, right] = await Promise.all([
          documentService.getDetail(
            token,
            selection.leftId,
            controller.signal,
          ),
          documentService.getDetail(
            token,
            selection.rightId,
            controller.signal,
          ),
        ])

        if (controller.signal.aborted) return

        if (
          left.status !== 'completed' ||
          right.status !== 'completed'
        ) {
          throw new Error(
            'Оба документа должны завершить обработку',
          )
        }

        const result = compareDocuments(
          left.extracted_data,
          right.extracted_data,
        )

        setComparison({
          left,
          right,
          result,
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

        setCompareError(
          error instanceof Error
            ? error.message
            : 'Не удалось сравнить документы',
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsComparing(false)
        }
      }
    }

    void runComparison(request)

    return () => controller.abort()
  }, [request, token, onUnauthorized])

  function resetComparison() {
    setRequest(null)
    setComparison(null)
    setCompareError('')
    setIsComparing(false)
    setOnlyDifferences(false)
  }

  function refreshDocuments() {
    resetComparison()
    setLeftId('')
    setRightId('')
    setDocuments([])
    setIsLoading(true)
    setRevision((value) => value + 1)
  }

  function startComparison() {
    if (
      !leftId ||
      !rightId ||
      leftId === rightId
    ) {
      return
    }

    setComparison(null)
    setCompareError('')
    setIsComparing(true)

    setRequest({
      leftId,
      rightId,
    })
  }

  // Формируем локальный текстовый отчёт.

  function downloadReport() {
    if (!comparison) return

    const { left, right, result } = comparison

    const lines = [
      'SmartDoc — отчёт о сравнении документов',
      `Дата: ${new Date().toLocaleString('ru-RU')}`,
      '',
      `Первый документ: ${left.filename}`,
      `UUID: ${left.id}`,
      `Второй документ: ${right.filename}`,
      `UUID: ${right.id}`,
      '',
      'Внимание: структурированные поля могут содержать эталонные или демонстрационные значения. Сверяйте данные с оригиналами документов.',
      'Сравнение не подтверждает подлинность документов.',
      '',
      `Всего полей: ${result.total}`,
      `Совпадения: ${result.matched}`,
      `Расхождения: ${result.mismatched}`,
      `Нет данных: ${result.missing}`,
      '',
      'Результаты:',
      '',
      ...result.fields.flatMap((field) => [
        getFieldLabel(field.key),
        `Документ 1: ${formatFieldValue(field.left)}`,
        `Документ 2: ${formatFieldValue(field.right)}`,
        `Результат: ${statusLabels[field.status]}`,
        '',
      ]),
    ]

    const blob = new Blob(
      ['\uFEFF', lines.join('\r\n')],
      { type: 'text/plain;charset=utf-8' },
    )

    const url = URL.createObjectURL(blob)

    const link = window.document.createElement('a')

    link.href = url
    link.download =
      `smartdoc-comparison-${Date.now()}.txt`

    window.document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000,
    )
  }

  const canCompare =
    Boolean(leftId && rightId) &&
    leftId !== rightId &&
    !isLoading &&
    !isComparing &&
    !loadError

  const visibleFields =
    comparison?.result.fields.filter(
      (field) =>
        !onlyDifferences ||
        field.status !== 'match',
    ) ?? []

  return (
    <div className="compare-page">
      <div className="dashboard-heading">
        <div>
          <h1>Сравнение документов</h1>
          <p>
            Сопоставляйте данные и выявляйте
            расхождения между документами.
          </p>
        </div>

        <div className="dashboard-actions">
          <Button
            variant="secondary"
            disabled={isLoading || isComparing}
            onClick={refreshDocuments}
          >
            <RefreshCw size={17} />
            Обновить список
          </Button>
        </div>
      </div>

      <Card padding="lg" className="compare-card">
        <div className="compare-section-heading">
          <GitCompare size={25} />

          <div>
            <h2>Выберите документы</h2>
            <p>
              Для сравнения доступны документы,
              завершившие обработку.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="dashboard-empty" role="status">
            <LoaderCircle
              size={28}
              className="auth-spinner"
            />
            <p>Загружаем документы...</p>
          </div>
        ) : loadError ? (
          <div className="dashboard-empty" role="alert">
            <AlertCircle size={30} />
            <h3>Не удалось загрузить документы</h3>
            <p>{loadError}</p>

            <Button
              variant="secondary"
              onClick={refreshDocuments}
            >
              Повторить
            </Button>
          </div>
        ) : documents.length < 2 ? (
          <div className="dashboard-empty">
            <FileText size={34} />

            <h3>Недостаточно документов</h3>

            <p>
              Для сравнения необходимо минимум
              два обработанных документа.
            </p>

            <Link
              to="/upload"
              className="dashboard-primary"
            >
              Загрузить документ
            </Link>
          </div>
        ) : (
          <>
            <div className="compare-selectors">
              <label className="compare-select-label">
                Первый документ

                <select
                  value={leftId}
                  onChange={(event) => {
                    setLeftId(event.target.value)
                    resetComparison()
                  }}
                >
                  <option value="">
                    Выберите документ
                  </option>

                  {documents
                    .filter(
                      (document) =>
                        document.id !== rightId,
                    )
                    .map((document) => (
                      <option
                        key={document.id}
                        value={document.id}
                      >
                        {document.filename}
                        {' — '}
                        {document.document_type
                          ? documentTypeLabels[
                              document.document_type
                            ]
                          : 'Тип не определён'}
                        {' · '}
                        {document.id.slice(0, 8)}
                      </option>
                    ))}
                </select>
              </label>

              <label className="compare-select-label">
                Второй документ

                <select
                  value={rightId}
                  onChange={(event) => {
                    setRightId(event.target.value)
                    resetComparison()
                  }}
                >
                  <option value="">
                    Выберите документ
                  </option>

                  {documents
                    .filter(
                      (document) =>
                        document.id !== leftId,
                    )
                    .map((document) => (
                      <option
                        key={document.id}
                        value={document.id}
                      >
                        {document.filename}
                        {' — '}
                        {document.document_type
                          ? documentTypeLabels[
                              document.document_type
                            ]
                          : 'Тип не определён'}
                        {' · '}
                        {document.id.slice(0, 8)}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            <div className="compare-actions">
              <span>
                Доступно документов: {documents.length}
              </span>

              <Button
                disabled={!canCompare}
                onClick={startComparison}
              >
                {isComparing ? (
                  <LoaderCircle
                    size={18}
                    className="auth-spinner"
                  />
                ) : (
                  <GitCompare size={18} />
                )}

                Сравнить документы
              </Button>
            </div>
          </>
        )}
      </Card>

      <div className="compare-notice">
        <Info size={18} />

        <span>
          Сравнение выполняется по извлечённым
          полям и не подтверждает подлинность
          документов. Структурированные поля могут содержать
эталонные или демонстрационные значения.
        </span>
      </div>

      {isComparing && (
        <Card padding="lg">
          <div className="dashboard-empty" role="status">
            <LoaderCircle
              size={30}
              className="auth-spinner"
            />

            <h3>Сравниваем документы</h3>
            <p>Получаем и сопоставляем данные...</p>
          </div>
        </Card>
      )}

      {compareError && (
        <Card padding="lg">
          <div className="dashboard-empty" role="alert">
            <AlertCircle size={32} />

            <h3>Не удалось сравнить документы</h3>
            <p>{compareError}</p>

            <Button
              variant="secondary"
              onClick={startComparison}
            >
              Повторить
            </Button>
          </div>
        </Card>
      )}

      {comparison && !isComparing && (
        <>
          <div className="compare-stats">
            <Card padding="md" className="compare-stat">
              <div>
                <span>Совпадения</span>
                <strong className="compare-match">
                  {comparison.result.matched}
                </strong>
              </div>

              <CheckCircle
                size={24}
                className="compare-match"
              />
            </Card>

            <Card padding="md" className="compare-stat">
              <div>
                <span>Расхождения</span>
                <strong className="compare-mismatch">
                  {comparison.result.mismatched}
                </strong>
              </div>

              <AlertCircle
                size={24}
                className="compare-mismatch"
              />
            </Card>

            <Card padding="md" className="compare-stat">
              <div>
                <span>Нет данных</span>
                <strong className="compare-missing">
                  {comparison.result.missing}
                </strong>
              </div>

              <MinusCircle
                size={24}
                className="compare-missing"
              />
            </Card>
          </div>

          <Card padding="lg" className="compare-card">
            <div className="compare-result-heading">
              <div>
                <h2>Результаты сравнения</h2>

                <p>
                  Всего полей: {comparison.result.total}
                </p>
              </div>

              <Button
                variant="secondary"
                disabled={comparison.result.total === 0}
                onClick={downloadReport}
              >
                <Download size={17} />
                Скачать отчёт
              </Button>
            </div>

            <div className="compare-document-links">
              <Link
                to={`/documents/${comparison.left.id}`}
              >
                <FileText size={17} />
                <span>{comparison.left.filename}</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to={`/documents/${comparison.right.id}`}
              >
                <FileText size={17} />
                <span>{comparison.right.filename}</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <label className="compare-checkbox">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(event) =>
                  setOnlyDifferences(event.target.checked)
                }
              />

              Скрыть совпадающие поля
            </label>

            {comparison.result.total === 0 ? (
              <div className="dashboard-empty">
                <Info size={30} />

                <h3>Нет данных для сравнения</h3>

                <p>
                  Документы не содержат извлечённых полей.
                </p>
              </div>
            ) : visibleFields.length === 0 ? (
              <div className="dashboard-empty">
                <CheckCircle
                  size={34}
                  className="compare-match"
                />

                <h3>Расхождений не найдено</h3>

                <p>
                  Все представленные поля совпадают.
                </p>
              </div>
            ) : (
              
<div className="compare-table-scroll">
  <div className="compare-mobile-list">
    {visibleFields.map((field) => (
      <div
        key={field.key}
        className="compare-mobile-field"
      >
        <div className="compare-mobile-field-header">
          <strong>
            {getFieldLabel(field.key)}
          </strong>

          <span
            className={
              `compare-status compare-${field.status}`
            }
          >
            {field.status === 'match' ? (
              <CheckCircle size={16} />
            ) : field.status === 'mismatch' ? (
              <AlertCircle size={16} />
            ) : (
              <MinusCircle size={16} />
            )}

            {statusLabels[field.status]}
          </span>
        </div>

        <div className="compare-mobile-values">
          <div>
            <span>Документ 1</span>

            <pre>
              {formatFieldValue(field.left)}
            </pre>
          </div>

          <div>
            <span>Документ 2</span>

            <pre>
              {formatFieldValue(field.right)}
            </pre>
          </div>
        </div>
      </div>
    ))}
  </div>

                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Поле</th>
                      <th scope="col">Документ 1</th>
                      <th scope="col">Документ 2</th>
                      <th scope="col">Результат</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleFields.map((field) => (
                      <tr key={field.key}>
                        <th scope="row">
                          {getFieldLabel(field.key)}
                        </th>

                        <td>
                          <pre>
                            {formatFieldValue(field.left)}
                          </pre>
                        </td>

                        <td>
                          <pre>
                            {formatFieldValue(field.right)}
                          </pre>
                        </td>

                        <td>
                          <span
                            className={
                              `compare-status compare-${field.status}`
                            }
                          >
                            {field.status === 'match' ? (
                              <CheckCircle size={16} />
                            ) : field.status === 'mismatch' ? (
                              <AlertCircle size={16} />
                            ) : (
                              <MinusCircle size={16} />
                            )}

                            {statusLabels[field.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {!request &&
        !comparison &&
        !isLoading &&
        !loadError &&
        documents.length >= 2 && (
          <Card padding="lg">
            <div className="dashboard-empty">
              <GitCompare size={38} />

              <h3>Начните сравнение</h3>

              <p>
                Выберите два документа, чтобы
                проверить совпадения и расхождения.
              </p>
            </div>
          </Card>
        )}
    </div>
  )
}
