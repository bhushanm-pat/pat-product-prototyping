import { describe, expect, it } from 'vitest'

import { normalizeAbbreviation, normalizeTag, parseOptionalInt } from './helpers'

describe('XP variant helpers', () => {
  it('normalizes tag chips with trimming, prod alphabet, and length cap', () => {
    expect(normalizeTag(' Featured Tag! ')).toBe('featured-tag')
    expect(normalizeTag('123456789012345678901234567890123')).toBe('12345678901234567890123456789012')
  })

  it('keeps abbreviation and integer parsing semantics', () => {
    expect(normalizeAbbreviation('abcdefghijklmnopqrstuvwxyz0123456789')).toBe('abcdefghijklmnopqrstuvwxyz012345')
    expect(parseOptionalInt('12')).toBe(12)
    expect(parseOptionalInt('12.5')).toBeNull()
  })
})
