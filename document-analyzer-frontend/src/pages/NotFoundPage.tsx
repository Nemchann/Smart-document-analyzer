
import { Link } from 'react-router'

import {
  FileQuestion,
  ArrowLeft,
  Files,
} from 'lucide-react'

import './NotFoundPage.css'

export function NotFoundPage() {
  return (
    <section
      className="not-found-page"
      aria-labelledby="not-found-title"
    >
      <div
        className="not-found-icon"
        aria-hidden="true"
      >
        <FileQuestion
          size={36}
          strokeWidth={1.6}
        />
      </div>

      <span className="not-found-code">
        error 404
      </span>

      <h1 id="not-found-title">
        Упс, cтраница не найдена
      </h1>

      <p>
        Возможно, страница была перемещена,
        удалена или вы перешли по неверной ссылке.
      </p>

      <div className="not-found-actions">
        <Link
          to="/"
          className="not-found-primary"
        >
          <ArrowLeft
            size={18}
            aria-hidden="true"
          />
          На главную
        </Link>

        <Link
          to="/documents"
          className="not-found-secondary"
        >
          <Files
            size={18}
            aria-hidden="true"
          />
          Все документы
        </Link>
      </div>

      <span className="not-found-footer">
        SmartDoc · Document AI
      </span>
    </section>
  )
}
