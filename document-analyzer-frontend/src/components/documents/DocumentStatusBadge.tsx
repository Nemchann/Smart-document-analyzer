
import { Badge } from '../ui/Badge'
import type { DocumentStatus } from '../../types/document'

const statusConfig = {
  processing: {
    label: 'В обработке',
    variant: 'info',
  },
  completed: {
    label: 'Обработан',
    variant: 'success',
  },
  failed: {
    label: 'Ошибка',
    variant: 'danger',
  },
} as const

export function DocumentStatusBadge({
  status,
}: {
  status: DocumentStatus
}) {
  const config = statusConfig[status]

  if (!config) {
    return <Badge>Неизвестный статус</Badge>
  }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}
