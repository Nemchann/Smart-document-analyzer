
import {
  useRef,
  useState,
  type DragEvent,
} from 'react'

import { Link } from 'react-router'

import {
  CloudUpload,
  FileText,
  X,
  Upload,
  LoaderCircle,
  CheckCircle,
  FileCheck,
  ScanText,
  ListChecks,
} from 'lucide-react'

import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

import { documentService } from '../services/documents'
import { ApiError } from '../services/api'

import type {
  DocumentUploadResponse,
} from '../types/document'

import './UploadPage.css'

const MAX_FILE_SIZE = 10 * 1024 * 1024

const ALLOWED_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'pdf',
]

interface UploadPageProps {
  token: string
  onUnauthorized: () => void
}

export function UploadPage({
  token,
  onUnauthorized,
}: UploadPageProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')

  const [result, setResult] =
    useState<DocumentUploadResponse | null>(null)

  function selectFile(selectedFile: File) {
    if (isUploading) return

    setError('')
    setResult(null)
    setFile(null)

    const extension = selectedFile.name
      .split('.')
      .pop()
      ?.toLowerCase()

    if (
      !extension ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      setError('Поддерживаются только JPG, PNG и PDF')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('Размер файла не должен превышать 10 МБ')
      return
    }

    if (selectedFile.size === 0) {
      setError('Выбранный файл пуст')
      return
    }

    setFile(selectedFile)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)

    if (isUploading) return

    if (event.dataTransfer.files.length > 1) {
      setError('Выберите только один документ')
      return
    }

    const droppedFile = event.dataTransfer.files[0]

    if (droppedFile) {
      selectFile(droppedFile)
    }
  }

  async function handleUpload() {
    if (!file || isUploading) return

    setError('')
    setResult(null)
    setIsUploading(true)

    try {
      const response = await documentService.upload(
        file,
        token,
      )

      setResult(response)
      setFile(null)
    } catch (error) {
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
          : 'Не удалось загрузить документ',
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="upload-page">
      <div className="upload-heading">
        <h1>Загрузка документов</h1>
        <p>
          Добавьте автомобильный документ
          для автоматического анализа.
        </p>
      </div>

      <Card className="upload-card" padding="lg">
        <div className="upload-card-heading">
          <h2>Новый документ</h2>
          <p>Выберите файл для обработки системой SmartDoc.</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          hidden
          disabled={isUploading}
          onChange={(event) => {
            const selectedFile = event.target.files?.[0]

            if (selectedFile) {
              selectFile(selectedFile)
            }

            event.target.value = ''
          }}
        />

        <div
          className={[
            'upload-dropzone',
            isDragging ? 'upload-dropzone--active' : '',
          ].filter(Boolean).join(' ')}
          onDragOver={(event) => {
            event.preventDefault()

            if (!isUploading) {
              setIsDragging(true)
            }
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="upload-dropzone-icon">
            <CloudUpload
              size={32}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <h3>Перетащите документ сюда</h3>

          <p>или выберите файл на устройстве</p>

          <Button
            variant="secondary"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
          >
            Выбрать файл
          </Button>

          <span className="upload-format-hint">
            JPG, PNG, PDF · до 10 МБ
          </span>
        </div>

        {file && (
          <div className="upload-file">
            <div className="upload-file-icon">
              <FileText size={23} aria-hidden="true" />
            </div>

            <div className="upload-file-info">
              <strong>{file.name}</strong>

              <span>
                {(file.size / 1024 / 1024).toFixed(2)} МБ
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              disabled={isUploading}
              aria-label="Убрать выбранный файл"
              onClick={() => setFile(null)}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="upload-result" role="status">
            <div className="upload-result-heading">
              <CheckCircle size={20} aria-hidden="true" />
              Документ принят сервером
            </div>

            <strong>{result.filename}</strong>

            <span className="upload-format-hint">
              ID: {result.id}
            </span>

            <div>
              {result.status === 'processing' && (
                <Badge variant="info">В обработке</Badge>
              )}

              {result.status === 'completed' && (
                <Badge variant="success">Обработан</Badge>
              )}

              {result.status === 'failed' && (
                <Badge variant="danger">Ошибка обработки</Badge>
              )}
            </div>

            <Link
              className="upload-result-link"
              to={`/documents/${result.id}`}
            >
              Открыть документ
            </Link>
          </div>
        )}

        <div className="upload-actions">
          <Button
            disabled={!file || isUploading}
            onClick={handleUpload}
          >
            {isUploading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="auth-spinner"
                  aria-hidden="true"
                />
                Отправляем документ...
              </>
            ) : (
              <>
                <Upload size={17} aria-hidden="true" />
                Загрузить документ
              </>
            )}
          </Button>
        </div>
      </Card>

      <Card className="upload-guide" padding="lg">
        <h2>Что произойдёт после загрузки?</h2>

        <div className="upload-guide-grid">
          <div className="upload-guide-item">
            <FileCheck size={23} aria-hidden="true" />
            <strong>Проверка файла</strong>
            <p>Проверка формата и размера документа.</p>
          </div>

          <div className="upload-guide-item">
            <ScanText size={23} aria-hidden="true" />
            <strong>Распознавание</strong>
            <p>Определение типа и извлечение данных.</p>
          </div>

          <div className="upload-guide-item">
            <ListChecks size={23} aria-hidden="true" />
            <strong>Результаты анализа</strong>
            <p>Просмотр полученной информации.</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
