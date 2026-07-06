import { describe, expect, it } from 'vitest'
import {
  formatStarPromoRemaining,
  getStarPackCtaText,
  getStarRecycleButtonText,
  getStarRecycleSummaryText,
  shouldShowStarRecycleSection,
} from './StarExchange.model'

describe('StarExchange.model', () => {
  it('formats promo countdowns at day, hour, minute, and expired boundaries', () => {
    const now = Date.UTC(2026, 0, 1, 0, 0, 0)

    expect([
      formatStarPromoRemaining(now + 2 * 1440 * 60000 + 4 * 60 * 60000, now),
      formatStarPromoRemaining(now + 5 * 60 * 60000 + 12 * 60000, now),
      formatStarPromoRemaining(now + 12 * 60000, now),
      formatStarPromoRemaining(now - 60000, now),
    ]).toEqual(['2d 4h', '5h 12m', '12m', '0m'])
  })

  it('keeps recycle section visible while there is work, progress, or completed state', () => {
    expect([
      shouldShowStarRecycleSection(0, false, false),
      shouldShowStarRecycleSection(2, false, false),
      shouldShowStarRecycleSection(0, true, false),
      shouldShowStarRecycleSection(0, false, true),
    ]).toEqual([false, true, true, true])
  })

  it('builds recycle summary copy with correct singular and completed states', () => {
    expect([
      getStarRecycleSummaryText({ displayCards: 1, displaySets: 1, hasRecycled: false }),
      getStarRecycleSummaryText({ displayCards: 2, displaySets: 3, hasRecycled: false }),
      getStarRecycleSummaryText({ displayCards: 1, displaySets: 3, hasRecycled: true }),
      getStarRecycleSummaryText({ displayCards: 2, displaySets: 3, hasRecycled: true }),
    ]).toEqual(['1 duplicate across 1 set', '2 duplicates across 3 sets', '1 card recycled', '2 cards recycled'])
  })

  it('builds recycle and pack CTA copy from current state', () => {
    expect([
      getStarRecycleButtonText({ displayStars: 10, isRecycling: true, hasRecycled: false }),
      getStarRecycleButtonText({ displayStars: 10, isRecycling: false, hasRecycled: true }),
      getStarRecycleButtonText({ displayStars: 10, isRecycling: false, hasRecycled: false }),
      getStarPackCtaText(true),
      getStarPackCtaText(false),
    ]).toEqual(['Recycling...', 'All Recycled ✓', 'Recycle All → 10 ★', 'Get Pack', 'Need Stars'])
  })
})
