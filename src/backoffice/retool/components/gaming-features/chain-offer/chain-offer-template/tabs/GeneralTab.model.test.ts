import { describe, expect, it } from 'vitest'
import { emptyToNull, GENERAL_COPY_LIMITS, normalizeChainOfferTag } from './GeneralTab.model'

describe('Chain Offer GeneralTab model', () => {
  it('keeps copy limits aligned with validation expectations', () => {
    expect(GENERAL_COPY_LIMITS).toEqual({
      name: 128,
      shortName: 96,
      tagline: 16,
      longDescription: 2048,
      description: 512,
    })
  })

  it('coerces nullable text fields without trimming user input', () => {
    expect(emptyToNull('')).toBeNull()
    expect(emptyToNull(' https://example.test/terms ')).toBe(' https://example.test/terms ')
  })

  it('normalizes template tags using the prod-compatible alphabet', () => {
    expect(normalizeChainOfferTag(' Welcome Bonus! ')).toBe('-welcome-bonus-')
    expect(normalizeChainOfferTag('VIP_2 / NL')).toBe('vip_2--nl')
  })
})
