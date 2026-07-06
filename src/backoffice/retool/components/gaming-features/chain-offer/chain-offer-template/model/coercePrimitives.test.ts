import { describe, expect, it } from 'vitest'
import { asInt } from './coercePrimitives'

describe('chain-offer coerce primitives', () => {
  it('truncates numeric cells while rejecting blank or malformed values', () => {
    expect(asInt(42.7, 1)).toBe(42)
    expect(asInt('42.7', 1)).toBe(42)
    expect(asInt(' ', 1)).toBe(1)
    expect(asInt(['42'], 1)).toBe(1)
  })
})
