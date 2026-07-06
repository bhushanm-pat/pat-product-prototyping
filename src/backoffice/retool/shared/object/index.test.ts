import { describe, expect, it } from 'vitest'

import { asRecord, isRecord } from './index'

describe('object record helpers', () => {
  it('accepts non-null objects and rejects arrays', () => {
    const record = { code: 'daily' }

    expect(isRecord(record)).toBe(true)
    expect(isRecord(['daily'])).toBe(false)
    expect(isRecord(null)).toBe(false)
  })

  it('falls back to an empty record for non-record input', () => {
    const record = { code: 'daily' }

    expect(asRecord(record)).toBe(record)
    expect(asRecord(['daily'])).toEqual({})
    expect(asRecord(undefined)).toEqual({})
  })
})
