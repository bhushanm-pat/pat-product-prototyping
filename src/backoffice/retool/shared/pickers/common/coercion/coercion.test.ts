import { describe, expect, it } from 'vitest'
import {
  coerceAvailability,
  coerceNullablePgCount,
  coercePositiveIntegerId,
  coerceStringifiedFiniteId,
} from '@/backoffice/retool/shared/pickers/common'

describe('Retool picker coercion helpers', () => {
  it('coerces string and number ids into stable string ids', () => {
    expect(coerceStringifiedFiniteId('template-1')).toBe('template-1')
    expect(coerceStringifiedFiniteId(42)).toBe('42')
  })

  it('rejects invalid stringified finite ids', () => {
    expect(coerceStringifiedFiniteId(Number.NaN)).toBe('')
    expect(coerceStringifiedFiniteId(Number.POSITIVE_INFINITY)).toBe('')
    expect(coerceStringifiedFiniteId(null)).toBe('')
    expect(coerceStringifiedFiniteId(undefined)).toBe('')
  })

  it('coerces positive number and string ids into numeric ids', () => {
    expect(coercePositiveIntegerId(7)).toBe(7)
    expect(coercePositiveIntegerId('8')).toBe(8)
    expect(coercePositiveIntegerId(' 9 ')).toBe(9)
  })

  it('rejects invalid positive numeric ids', () => {
    expect(coercePositiveIntegerId(0)).toBe(0)
    expect(coercePositiveIntegerId(-1)).toBe(0)
    expect(coercePositiveIntegerId(1.5)).toBe(0)
    expect(coercePositiveIntegerId('')).toBe(0)
    expect(coercePositiveIntegerId('not-an-id')).toBe(0)
    expect(coercePositiveIntegerId(Number.MAX_SAFE_INTEGER + 1)).toBe(0)
    expect(coercePositiveIntegerId(true)).toBe(0)
    expect(coercePositiveIntegerId([7])).toBe(0)
  })

  it('parses non-negative PG count numbers and strings', () => {
    expect(coerceNullablePgCount(0)).toBe(0)
    expect(coerceNullablePgCount(12)).toBe(12)
    expect(coerceNullablePgCount('0')).toBe(0)
    expect(coerceNullablePgCount('9007199254740991')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('rejects malformed PG counts', () => {
    expect(coerceNullablePgCount(null)).toBeNull()
    expect(coerceNullablePgCount(undefined)).toBeNull()
    expect(coerceNullablePgCount('')).toBeNull()
    expect(coerceNullablePgCount('12.5')).toBeNull()
    expect(coerceNullablePgCount('-1')).toBeNull()
    expect(coerceNullablePgCount('not-a-count')).toBeNull()
    expect(coerceNullablePgCount(Number.MAX_SAFE_INTEGER + 1)).toBeNull()
  })

  it('uses explicit availability flags before the fallback', () => {
    expect(coerceAvailability(true, false)).toBe(true)
    expect(coerceAvailability(false, true)).toBe(false)
    expect(coerceAvailability('true', false)).toBe(true)
    expect(coerceAvailability('false', true)).toBe(false)
    expect(coerceAvailability(1, false)).toBe(true)
    expect(coerceAvailability(0, true)).toBe(false)
  })

  it('uses fallback availability when the row flag is absent or nullable', () => {
    expect(coerceAvailability(undefined, true)).toBe(true)
    expect(coerceAvailability(null, false)).toBe(false)
  })
})
