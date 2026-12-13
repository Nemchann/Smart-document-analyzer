
import type { DocumentType } from '../types/document'

export const documentTypeLabels: Record<DocumentType, string> = {
  PTS: 'Паспорт транспортного средства',
  STS: 'Свидетельство о регистрации ТС',
  OSAGO: 'Полис ОСАГО',
  DIAGNOSTIC_CARD: 'Диагностическая карта',
}

const fieldLabels: Record<string, string> = {
  vin: 'VIN-номер',
  brand: 'Марка',
  make: 'Марка',
  model: 'Модель',
  year: 'Год выпуска',
  manufacture_year: 'Год выпуска',
  color: 'Цвет',
  engine_number: 'Номер двигателя',
  engine_power: 'Мощность двигателя',
  engine_volume: 'Объём двигателя',
  body_number: 'Номер кузова',
  chassis_number: 'Номер шасси',
  registration_number: 'Регистрационный номер',
  license_plate: 'Государственный номер',
  owner: 'Владелец',
  owner_name: 'ФИО владельца',
  address: 'Адрес',
  series: 'Серия документа',
  number: 'Номер документа',
  document_number: 'Номер документа',
  issue_date: 'Дата выдачи',
  expiry_date: 'Срок действия',
  insurer: 'Страховая компания',
  policy_number: 'Номер полиса',
  category: 'Категория ТС',
}

export function getFieldLabel(key: string): string {
  return Object.prototype.hasOwnProperty.call(fieldLabels, key)
    ? fieldLabels[key]
    : key.replace(/_/g, ' ')
}

export function formatFieldValue(value: unknown): string {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Не указано'
  }

  if (typeof value === 'boolean') {
    return value ? 'Да' : 'Нет'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2)
  }

  return String(value)
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDocumentDate(value: string): string {
  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Не указано'
    : dateFormatter.format(date)
}
