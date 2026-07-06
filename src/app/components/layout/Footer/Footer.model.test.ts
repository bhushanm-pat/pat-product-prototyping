import { describe, expect, it } from 'vitest'
import { getFooterData, getFooterPhoneHref } from './Footer.model'

describe('Footer.model', () => {
  it('returns brand-specific footer data and PlayFame fallback for unknown brands', () => {
    expect([
      getFooterData('ace').brandName,
      getFooterData('spindoo').aboutLinks[0]?.text,
      getFooterData('unknown-brand').brandName,
    ]).toEqual(['Ace', 'About Spindoo', 'PlayFame'])
  })

  it('formats display phone numbers as tel links with digits only', () => {
    expect(getFooterPhoneHref('+1 (619) 568-2715')).toBe('tel:16195682715')
  })
})
