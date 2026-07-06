import { describe, expect, it } from 'vitest'

import { parseOptionalFloat, parseOptionalInt, parsePositiveInt } from '@/backoffice/retool/shared/numeric'

describe('numeric helpers', () => {
  it('parses optional number input strings with prefix-compatible behavior', () => {
    expect(parseOptionalInt('12.5')).toBe(12)
    expect(parseOptionalFloat('12.5')).toBe(12.5)
    expect(parseOptionalInt('')).toBeNull()
  })

  it('parses positive integer ids strictly', () => {
    expect(parsePositiveInt('42')).toBe(42)
    expect(parsePositiveInt(' 42 ')).toBe(42)
    expect(parsePositiveInt(null)).toBeNull()
    expect(parsePositiveInt('')).toBeNull()
    expect(parsePositiveInt('0')).toBeNull()
    expect(parsePositiveInt('-1')).toBeNull()
    expect(parsePositiveInt('1.5')).toBeNull()
  })
})
