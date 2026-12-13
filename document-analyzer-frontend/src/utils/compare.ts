
export type ComparisonStatus =
  | 'match'
  | 'mismatch'
  | 'missing'

export interface ComparisonField {
  key: string
  left: unknown
  right: unknown
  status: ComparisonStatus
}

export interface ComparisonResult {
  fields: ComparisonField[]
  matched: number
  mismatched: number
  missing: number
  total: number
}

function isMissing(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '')
  )
}

function normalize(value: unknown): unknown {
  if (typeof value === 'string') {
    return value
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
  }

  if (Array.isArray(value)) {
    return value.map(normalize)
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [
          key,
          normalize(item),
        ]),
    )
  }

  return value
}

function valuesMatch(
  left: unknown,
  right: unknown,
): boolean {
  return (
    JSON.stringify(normalize(left)) ===
    JSON.stringify(normalize(right))
  )
}

export function compareDocuments(
  left: Record<string, unknown> | null | undefined,
  right: Record<string, unknown> | null | undefined,
): ComparisonResult {
  const leftData = left ?? {}
  const rightData = right ?? {}

  const keys = new Set([
    ...Object.keys(leftData),
    ...Object.keys(rightData),
  ])

  const fields: ComparisonField[] = []

  for (const key of keys) {
  if (key === 'raw_ocr_text') continue
    const leftValue = Object.prototype.hasOwnProperty.call(
      leftData,
      key,
    )
      ? leftData[key]
      : undefined

    const rightValue = Object.prototype.hasOwnProperty.call(
      rightData,
      key,
    )
      ? rightData[key]
      : undefined

    let status: ComparisonStatus

    if (isMissing(leftValue) || isMissing(rightValue)) {
      status = 'missing'
    } else if (valuesMatch(leftValue, rightValue)) {
      status = 'match'
    } else {
      status = 'mismatch'
    }

    fields.push({
      key,
      left: leftValue,
      right: rightValue,
      status,
    })
  }

  const order: Record<ComparisonStatus, number> = {
    mismatch: 0,
    missing: 1,
    match: 2,
  }

  fields.sort(
    (a, b) => order[a.status] - order[b.status],
  )

  return {
    fields,
    matched: fields.filter(
      (field) => field.status === 'match',
    ).length,
    mismatched: fields.filter(
      (field) => field.status === 'mismatch',
    ).length,
    missing: fields.filter(
      (field) => field.status === 'missing',
    ).length,
    total: fields.length,
  }
}
