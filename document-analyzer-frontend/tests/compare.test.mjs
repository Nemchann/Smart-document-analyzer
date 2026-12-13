
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  compareDocuments,
} from '../src/utils/compare.ts'

test('Identical documents match', () => {
  const data = {
    vin: 'XTA228',
    brand: 'LADA',
    model: 'Vesta',
  }

  const result = compareDocuments(data, data)

  assert.equal(result.total, 3)
  assert.equal(result.matched, 3)
  assert.equal(result.mismatched, 0)
  assert.equal(result.missing, 0)
})

test('Different VIN values are detected', () => {
  const result = compareDocuments(
    {
      vin: 'XTA228',
      brand: 'LADA',
      model: 'Vesta',
    },
    {
      vin: 'XTA229',
      brand: 'LADA',
      model: 'Vesta',
    },
  )

  assert.equal(result.matched, 2)
  assert.equal(result.mismatched, 1)
  assert.equal(result.fields[0].key, 'vin')
  assert.equal(result.fields[0].status, 'mismatch')
})

test('Case and extra spaces are ignored', () => {
  const result = compareDocuments(
    { brand: '  LADA  ', model: 'LADA   Vesta' },
    { brand: 'lada', model: 'lada vesta' },
  )

  assert.equal(result.matched, 2)
  assert.equal(result.mismatched, 0)
})

test('Missing fields are detected', () => {
  const result = compareDocuments(
    { vin: 'XTA228', year: null },
    { year: 2020, color: 'White' },
  )

  assert.equal(result.total, 3)
  assert.equal(result.missing, 3)
})

test('Empty strings are treated as missing', () => {
  const result = compareDocuments(
    { vin: '   ' },
    { vin: 'XTA228' },
  )

  assert.equal(result.missing, 1)
})

test('Empty documents are handled safely', () => {
  const result = compareDocuments(null, undefined)

  assert.equal(result.total, 0)
  assert.equal(result.matched, 0)
  assert.equal(result.mismatched, 0)
  assert.equal(result.missing, 0)
})

test('Nested objects are compared correctly', () => {
  const result = compareDocuments(
    {
      vehicle: {
        brand: 'LADA',
        year: 2020,
      },
    },
    {
      vehicle: {
        year: 2020,
        brand: 'lada',
      },
    },
  )

  assert.equal(result.matched, 1)
})

test('Arrays are compared correctly', () => {
  const result = compareDocuments(
    { categories: ['B', 'C'] },
    { categories: ['b', 'c'] },
  )

  assert.equal(result.matched, 1)
})

test('Zero and false are valid values', () => {
  const result = compareDocuments(
    { mileage: 0, restricted: false },
    { mileage: 0, restricted: false },
  )

  assert.equal(result.matched, 2)
  assert.equal(result.missing, 0)
})

test('Different value types are detected', () => {
  const result = compareDocuments(
    { year: 2020 },
    { year: '2020' },
  )

  assert.equal(result.mismatched, 1)
})

test('Raw OCR text is excluded from comparison', () => {
  const result = compareDocuments(
    {
      vin: 'XTA228',
      brand: 'LADA',
      raw_ocr_text: 'First OCR result',
    },
    {
      vin: 'XTA228',
      brand: 'LADA',
      raw_ocr_text: 'Different OCR result',
    },
  )

  assert.equal(result.total, 2)
  assert.equal(result.matched, 2)
  assert.equal(result.mismatched, 0)
  assert.equal(result.missing, 0)

  assert.equal(
    result.fields.some(
      (field) => field.key === 'raw_ocr_text',
    ),
    false,
  )
})

test('Raw OCR text is ignored for legacy documents', () => {
  const result = compareDocuments(
    {
      brand: 'LADA',
      raw_ocr_text: 'Recognized text',
    },
    {
      brand: 'LADA',
    },
  )

  assert.equal(result.total, 1)
  assert.equal(result.matched, 1)
  assert.equal(result.missing, 0)
})
