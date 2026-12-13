
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  Search,
  ScanText,
  FileText,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  SearchX,
  X,
  Info,
} from 'lucide-react'

import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

import {
  DocumentStatusBadge,
} from '../components/documents/DocumentStatusBadge'

import { searchService } from '../services/search'
import { ApiError } from '../services/api'

import {
  documentTypeLabels,
  formatDocumentDate,
} from '../utils/document'

import type { DocumentListItem } from '../types/document'

import './DashboardPage.css'
import './SearchPage.css'

interface SearchPageProps {
  token: string
  onUnauthorized: () => void
}

interface SearchRequest {
  query: string
}

const exampleQueries = [
  'LADA Vesta',
  'VIN автомобиля',
  'Паспорт транспортного средства',
  'Свидетельство о регистрации',
]

export function SearchPage({
  token,
  onUnauthorized,
}: SearchPageProps) {
  const [query, setQuery] = useState('')

  const [request, setRequest] =
    useState<SearchRequest | null>(null)

  const [results, setResults] =
    useState<DocumentListItem[] | null>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!request) return

    const controller = new AbortController()

    async function loadResults(searchQuery: string) {
      setIsLoading(true)
      setError('')
      setResults(null)

      try {
        const response =
          await searchService.searchDocuments(
            token,
            searchQuery,
            20,
            controller.signal,
          )

        if (controller.signal.aborted) return

        // Один документ может содержать несколько
        // подходящих векторных фрагментов.
        const uniqueResults = Array.from(
          new Map(
            response.map((document) => [
              document.id,
              document,
            ]),
          ).values(),
        )

        setResults(uniqueResults)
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
            : 'Не удалось выполнить поиск',
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadResults(request.query)

    return () => controller.abort()
  }, [request, token, onUnauthorized])

  function submitSearch(value: string) {
    const normalizedQuery = value.trim()

    if (!normalizedQuery) return

    setQuery(normalizedQuery)
    setResults(null)
    setError('')
    setIsLoading(true)

    setRequest({
      query: normalizedQuery,
    })
  }

  function clearSearch() {
    setQuery('')
    setRequest(null)
    setResults(null)
    setError('')
    setIsLoading(false)
  }

  return (
    <div className="search-page">
      <div className="dashboard-heading">
        <div>
          <h1>Интеллектуальный поиск</h1>

          <p>
            Находите документы по содержимому
            и смыслу поискового запроса.
          </p>
        </div>
      </div>

      <Card padding="lg" className="search-card">
        <div className="search-section-heading">
          <div className="search-main-icon">
            <Search size={25} aria-hidden="true" />
          </div>

          <div>
            <h2>Поиск по документам</h2>

            <p>
              Введите VIN, марку автомобиля,
              модель или текстовое описание.
            </p>
          </div>
        </div>

        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitSearch(query)
          }}
        >
          <div className="search-input-wrap">
            <Search size={20} aria-hidden="true" />

            <input
              type="search"
              aria-label="Поисковый запрос"
              placeholder="Например, LADA Vesta"
              value={query}
              maxLength={500}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />

            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Очистить поиск"
                onClick={clearSearch}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          <Button
            type="submit"
            disabled={!query.trim()}
          >
            {isLoading ? (
              <LoaderCircle
                size={18}
                className="auth-spinner"
                aria-hidden="true"
              />
            ) : (
              <Search size={18} aria-hidden="true" />
            )}

            Найти документы
          </Button>
        </form>

        <div className="search-examples">
          <span>Примеры запросов</span>

          <div className="search-example-list">
            {exampleQueries.map((example) => (
              <button
                type="button"
                key={example}
                className="search-example"
                onClick={() => submitSearch(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="search-notice">
        <Info size={18} aria-hidden="true" />

        <span>
          Поиск выполняется только по вашим
          документам. Результаты сортируются
          по близости к поисковому запросу.
          Поиск выполняется по векторным представлениям
структурированных данных, которые могут содержать
эталонные или демонстрационные значения.
        </span>
      </div>

      {!request ? (
        <Card padding="lg">
          <div className="dashboard-empty">
            <ScanText size={38} aria-hidden="true" />

            <h3>Начните поиск</h3>

            <p>
              Введите запрос, чтобы найти подходящие
              документы в вашей рабочей области.
            </p>
          </div>
        </Card>
      ) : isLoading ? (
        <Card padding="lg">
          <div className="dashboard-empty" role="status">
            <LoaderCircle
              size={32}
              className="auth-spinner"
              aria-hidden="true"
            />

            <h3>Выполняем поиск</h3>

            <p>Подбираем подходящие документы...</p>
          </div>
        </Card>
      ) : error ? (
        <Card padding="lg">
          <div className="dashboard-empty" role="alert">
            <AlertCircle size={32} aria-hidden="true" />

            <h3>Не удалось выполнить поиск</h3>

            <p>{error}</p>

            <Button
              variant="secondary"
              onClick={() => submitSearch(request.query)}
            >
              Повторить
            </Button>
          </div>
        </Card>
      ) : results?.length === 0 ? (
        <Card padding="lg">
          <div className="dashboard-empty">
            <SearchX size={38} aria-hidden="true" />

            <h3>Документы не найдены</h3>

            <p>
              Попробуйте изменить запрос или
              загрузить новые документы.
            </p>

            <Link
              to="/upload"
              className="dashboard-primary"
            >
              Загрузить документ
            </Link>
          </div>
        </Card>
      ) : results ? (
        <section className="search-results">
          <div className="search-results-heading">
            <div>
              <h2>Результаты поиска</h2>

              <p>По запросу «{request.query}»</p>
            </div>

            <span role="status">
              Найдено: {results.length}
            </span>
          </div>

          <div className="search-results-grid">
            {results.map((document) => (
              <Card
                key={document.id}
                padding="md"
                className="search-result-card"
              >
                <div className="search-result-header">
                  <div className="dashboard-file-icon">
                    <FileText size={23} aria-hidden="true" />
                  </div>

                  <div className="search-result-info">
                    <h3 title={document.filename}>
                      {document.filename}
                    </h3>

                    <p>
                      {document.document_type
                        ? documentTypeLabels[
                            document.document_type
                          ]
                        : 'Тип не определён'}
                    </p>
                  </div>
                </div>

                <div className="search-result-meta">
                  <DocumentStatusBadge
                    status={document.status}
                  />

                  <span>
                    {formatDocumentDate(document.created_at)}
                  </span>
                </div>

                <div className="search-result-footer">
                  <Link
                    to={`/documents/${document.id}`}
                    className="search-result-link"
                  >
                    Открыть документ
                    <ArrowRight
                      size={17}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
