
import { useId, type InputHTMLAttributes } from 'react'
import './Input.css'

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({
  label,
  error,
  id,
  className = '',
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  const descriptionIds = [
    describedBy,
    error ? errorId : undefined,
  ].filter(Boolean).join(' ')

  return (
    <div className="input-field">
      <label
        className="input-label"
        htmlFor={inputId}
      >
        {label}
      </label>

      <input
        {...props}
        id={inputId}
        className={`input-control ${className}`.trim()}
        aria-invalid={error ? true : invalid}
        aria-describedby={descriptionIds || undefined}
      />

      {error && (
        <span
          id={errorId}
          className="input-error"
        >
          {error}
        </span>
      )}
    </div>
  )
}
