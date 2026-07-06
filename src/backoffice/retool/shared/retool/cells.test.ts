import { describe, expect, it } from 'vitest'

import {
  readBoolean,
  readFallbackField,
  readNullableBoolean,
  readNullableNumber,
  readNumber,
  readStringOrNumber,
} from './cells'

describe('Retool cell helpers', () => {
  it('reads the primary field when it is present, including falsy values', () => {
    const row = {
      active: false,
      count: 0,
      label: '',
      fallback: 'fallback',
    }

    expect(readFallbackField(row, 'active', 'fallback')).toBe(false)
    expect(readFallbackField(row, 'count', 'fallback')).toBe(0)
    expect(readFallbackField(row, 'label', 'fallback')).toBe('')
  })

  it('falls back when the primary field is nullish', () => {
    const row = {
      camelNull: null,
      camelMissing: undefined,
      snake: 'fallback',
    }

    expect(readFallbackField(row, 'camelNull', 'snake')).toBe('fallback')
    expect(readFallbackField(row, 'camelMissing', 'snake')).toBe('fallback')
  })

  it('coerces finite numeric cells without accepting blank or malformed values', () => {
    expect(readNumber(' 2.5 ', 7)).toBe(2.5)
    expect(readNumber(' ', 7)).toBe(7)
    expect(readNullableNumber(' 3 ')).toBe(3)
    expect(readNullableNumber(' ')).toBeNull()
    expect(readNullableNumber([1])).toBeNull()
    expect(readStringOrNumber(Number.POSITIVE_INFINITY)).toBe('')
  })

  it('coerces boolean cells with nullable and fallback variants', () => {
    expect(readNullableBoolean('true')).toBe(true)
    expect(readNullableBoolean('off')).toBe(false)
    expect(readNullableBoolean('1')).toBe(true)
    expect(readNullableBoolean('0')).toBe(false)
    expect(readNullableBoolean(1)).toBe(true)
    expect(readNullableBoolean(0)).toBe(false)
    expect(readNullableBoolean('unknown')).toBeNull()
    expect(readBoolean('unknown', true)).toBe(true)
  })
})
