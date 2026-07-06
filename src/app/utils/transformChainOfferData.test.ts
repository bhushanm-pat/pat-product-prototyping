import { describe, expect, it } from 'vitest'

import { resolveChainOfferEndTime, transformChainOfferData } from './transformChainOfferData'

const NOW = Date.UTC(2026, 5, 7, 12)
const DAY_MS = 24 * 60 * 60 * 1000

describe('resolveChainOfferEndTime', () => {
  it('defaults missing expiry to six days from the injected clock', () => {
    expect(resolveChainOfferEndTime(undefined, NOW)).toBe(new Date(NOW + 6 * DAY_MS).toISOString())
  })

  it('defaults invalid expiry to six days from the injected clock', () => {
    expect(resolveChainOfferEndTime('not-a-date', NOW)).toBe(new Date(NOW + 6 * DAY_MS).toISOString())
  })

  it('keeps realistic backend expiry timestamps', () => {
    const expiresAt = new Date(NOW + 2 * DAY_MS + 3 * 60 * 60 * 1000).toISOString()

    expect(resolveChainOfferEndTime(expiresAt, NOW)).toBe(expiresAt)
  })

  it('caps unrealistic backend expiry timestamps to six days and four hours', () => {
    const expiresAt = new Date(NOW + 20 * DAY_MS).toISOString()

    expect(resolveChainOfferEndTime(expiresAt, NOW)).toBe(new Date(NOW + (6 * 24 + 4) * 60 * 60 * 1000).toISOString())
  })
})

describe('transformChainOfferData', () => {
  it('uses the injected clock when raw data has no expiry', () => {
    const result = transformChainOfferData({ mapItems: [] }, NOW)

    expect(result.endTime).toBe(new Date(NOW + 6 * DAY_MS).toISOString())
  })
})
