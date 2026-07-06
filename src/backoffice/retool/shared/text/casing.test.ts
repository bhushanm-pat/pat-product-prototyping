import { describe, expect, it } from 'vitest'
import { startCase } from './casing'

describe('startCase', () => {
  it('formats compact identifiers while preserving existing inner casing', () => {
    expect(startCase('home_page-banner')).toBe('Home Page Banner')
    expect(startCase('VIP_offer')).toBe('VIP Offer')
    expect(startCase('  level__type--promo  ')).toBe('Level Type Promo')
    expect(startCase('')).toBe('')
  })
})
