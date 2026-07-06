import { describe, expect, it } from 'vitest'

import { numOrNull } from './coercePrimitives'

describe('questline coerce primitives', () => {
  it('coerces nullable numeric Retool cells', () => {
    expect(numOrNull(7)).toBe(7)
    expect(numOrNull(' 7 ')).toBe(7)
    expect(numOrNull('')).toBeNull()
    expect(numOrNull([7])).toBeNull()
  })
})
