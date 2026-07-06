import { describe, expect, it } from 'vitest'

import { formatMegaBonanzaLoyaltyTimeRemaining } from './loyaltyCountdown'

const NOW = Date.UTC(2026, 5, 7, 12)

describe('formatMegaBonanzaLoyaltyTimeRemaining', () => {
  it('formats days and hours while at least one day remains', () => {
    const expiresAt = NOW + 3 * 86_400_000 + 5 * 3_600_000 + 20 * 60_000

    expect(formatMegaBonanzaLoyaltyTimeRemaining(expiresAt, NOW)).toBe('3d 5h')
  })

  it('formats hours and minutes below one day', () => {
    const expiresAt = NOW + 4 * 3_600_000 + 12 * 60_000

    expect(formatMegaBonanzaLoyaltyTimeRemaining(expiresAt, NOW)).toBe('4h 12m')
  })

  it('formats minutes below one hour', () => {
    const expiresAt = NOW + 42 * 60_000 + 59_000

    expect(formatMegaBonanzaLoyaltyTimeRemaining(expiresAt, NOW)).toBe('42m')
  })

  it('returns expired when the period is over', () => {
    expect(formatMegaBonanzaLoyaltyTimeRemaining(NOW, NOW)).toBe('Expired')
  })
})
