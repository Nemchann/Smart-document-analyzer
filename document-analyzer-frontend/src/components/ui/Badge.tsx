
import type { HTMLAttributes } from 'react'
import './Badge.css'

type BadgeVariant =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  dot?: boolean
}

export function Badge({
  variant = 'neutral',
  dot = true,
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={`badge badge--${variant} ${className}`.trim()}
    >
      {dot && (
        <span className="badge-dot" aria-hidden="true" />
      )}

      {children}
    </span>
  )
}
