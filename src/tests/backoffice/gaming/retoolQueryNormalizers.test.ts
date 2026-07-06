import { describe, expect, it } from 'vitest'
import {
  asBoolean,
  asNullableNumber,
  asNullableStringArray,
  asNullableStringOrNumber,
  asNumber,
  asNumberArray,
  asStringOrNumber,
  coerceRowList,
} from '@/backoffice/retool/shared/list'
import { asRecord, coerceCatalogRows, isRecord, unwrapSingleField } from '@/backoffice/retool/shared/retool'

interface CatalogRow {
  id: number
  code: string
}

const guardCatalogRow = (row: unknown): row is CatalogRow =>
  isRecord(row) && typeof row['id'] === 'number' && typeof row['code'] === 'string'

const projectCatalogRow = (row: unknown): CatalogRow | null => {
  if (!isRecord(row)) return null
  if (row['id'] === null || row['id'] === undefined) return null
  const id = typeof row['id'] === 'number' ? row['id'] : Number(row['id'])
  if (!Number.isFinite(id) || typeof row['code'] !== 'string') return null
  return { id, code: row['code'] }
}

describe('Retool query normalizers', () => {
  it('coerces row arrays for list bridges and catalog bridges', () => {
    const raw = [
      { id: 1, code: 'daily' },
      { id: 2, code: 'vip' },
    ]

    expect(coerceRowList(raw, projectCatalogRow)).toEqual(raw)
    expect(coerceCatalogRows(raw, guardCatalogRow, 'catalog').data).toEqual(raw)
  })

  it('coerces column-major Retool query data for both bridge families', () => {
    const raw = {
      id: [1, 2],
      code: ['daily', 'vip'],
    }

    expect(coerceRowList(raw, projectCatalogRow)).toEqual([
      { id: 1, code: 'daily' },
      { id: 2, code: 'vip' },
    ])
    expect(coerceCatalogRows(raw, guardCatalogRow, 'catalog').data).toEqual([
      { id: 1, code: 'daily' },
      { id: 2, code: 'vip' },
    ])
  })

  it('unwraps Retool runtime query envelopes for list bridges', () => {
    const raw = {
      __retoolWrappedQuery__: true,
      queryData: {
        id: [1],
        code: ['daily'],
      },
    }

    expect(coerceRowList(raw, projectCatalogRow)).toEqual([{ id: 1, code: 'daily' }])
    expect(coerceRowList([raw], projectCatalogRow)).toEqual([{ id: 1, code: 'daily' }])
  })

  it('unwraps single-field JSON RPC payloads for catalog bridges', () => {
    const raw = [{ payload: '[{"id":1,"code":"daily"}]' }]

    expect(unwrapSingleField(raw[0])).toEqual([{ id: 1, code: 'daily' }])
    expect(coerceCatalogRows(raw, guardCatalogRow, 'catalog').data).toEqual([{ id: 1, code: 'daily' }])
  })

  it('coerces only plain objects to records', () => {
    expect(asRecord({ code: 'daily' })).toEqual({ code: 'daily' })
    expect(asRecord(['not', 'a', 'record'])).toEqual({})
    expect(asRecord(null)).toEqual({})
  })

  it('keeps distinct malformed-row semantics explicit', () => {
    const raw = [
      { id: 1, code: 'daily' },
      { id: null, code: 'broken' },
    ]

    expect(coerceRowList(raw, projectCatalogRow)).toEqual([{ id: 1, code: 'daily' }])
    expect(coerceCatalogRows(raw, guardCatalogRow, 'catalog')).toEqual({
      data: [],
      error:
        'We could not load catalog. Refresh the page. If this keeps happening, ask an admin to check the catalog setup.',
    })
  })

  it('preserves nullable string-array semantics for optional row fields', () => {
    expect(asNullableStringArray(['promo', 7, 'test', null])).toEqual(['promo', 'test'])
    expect(asNullableStringArray(null)).toBeNull()
  })

  it('coerces Retool string-or-number identifiers without accepting other shapes', () => {
    expect(asStringOrNumber(42)).toBe('42')
    expect(asStringOrNumber('42')).toBe('42')
    expect(asStringOrNumber(null)).toBe('')
    expect(asStringOrNumber(Number.POSITIVE_INFINITY)).toBe('')
    expect(asNullableStringOrNumber(42)).toBe('42')
    expect(asNullableStringOrNumber('42')).toBe('42')
    expect(asNullableStringOrNumber(null)).toBeNull()
    expect(asNullableStringOrNumber(Number.NaN)).toBeNull()
  })

  it('coerces finite number arrays while dropping malformed entries', () => {
    expect(asNumber(42)).toBe(42)
    expect(asNumber(' 42 ')).toBe(42)
    expect(asNumber(false)).toBe(0)
    expect(asNullableNumber('')).toBeNull()
    expect(asNullableNumber([1])).toBeNull()
    expect(asNumberArray([1, '2', 'bad', Number.POSITIVE_INFINITY, null, 3.5])).toEqual([1, 2, 3.5])
    expect(asNumberArray('not-an-array')).toEqual([])
  })

  it('coerces Retool boolean cells without broad truthy casting', () => {
    expect(asBoolean(true)).toBe(true)
    expect(asBoolean(false)).toBe(false)
    expect(asBoolean('true')).toBe(true)
    expect(asBoolean('false')).toBe(false)
    expect(asBoolean(1)).toBe(true)
    expect(asBoolean(0)).toBe(false)
    expect(asBoolean('yes')).toBe(false)
    expect(asBoolean('yes', true)).toBe(true)
  })
})
