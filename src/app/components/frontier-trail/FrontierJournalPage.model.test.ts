import { describe, expect, it } from 'vitest'
import {
  buildVaultPreview,
  calculateProgressPercent,
  calculateTrailMeterPercent,
  getClaimableSetCount,
  getSetCardState,
  getSetCardTag,
  isAlbumComplete,
  normalizeRewardLabel,
} from './FrontierJournalPage.model'

describe('FrontierJournalPage model', () => {
  it('classifies set card states', () => {
    expect(getSetCardState(9, 9, false)).toBe('claimable')
    expect(getSetCardState(9, 9, true)).toBe('done')
    expect(getSetCardState(8, 9, false)).toBe('one-away')
    expect(getSetCardState(4, 9, false)).toBe('started')
    expect(getSetCardState(0, 9, false)).toBe('empty')
    expect(getSetCardState(0, 0, false)).toBe('empty')
  })

  it('lets progress tags outrank spotlight and falls back to spotlight for untagged states', () => {
    expect(getSetCardTag('claimable', 'set-1', 'set-1')).toEqual({ label: 'Claim!', isSpotlight: false })
    expect(getSetCardTag('one-away', 'set-1', 'set-1')).toEqual({ label: '1 away', isSpotlight: false })
    expect(getSetCardTag('done', 'set-1', 'set-1')).toEqual({ label: 'Done', isSpotlight: false })
    expect(getSetCardTag('started', 'set-1', 'set-1')).toEqual({ label: 'Spotlight', isSpotlight: true })
    expect(getSetCardTag('empty', 'set-1', 'set-2')).toEqual({ label: null, isSpotlight: false })
  })

  it('calculates progress and album completion with an empty-album guard', () => {
    expect(calculateProgressPercent(0, 0)).toBe(0)
    expect(calculateProgressPercent(5, 10)).toBe(50)
    expect(isAlbumComplete(0, 0)).toBe(false)
    expect(isAlbumComplete(10, 10)).toBe(true)
  })

  it('calculates Trail Meter percent for capped and active meters', () => {
    expect(calculateTrailMeterPercent({ ticks: 3, target: 10, isCapped: false })).toBe(30)
    expect(calculateTrailMeterPercent({ ticks: 12, target: 10, isCapped: false })).toBe(120)
    expect(calculateTrailMeterPercent({ ticks: 0, target: 0, isCapped: false })).toBe(0)
    expect(calculateTrailMeterPercent({ ticks: 0, target: 10, isCapped: true })).toBe(100)
  })

  it('counts completed unclaimed sets', () => {
    expect(
      getClaimableSetCount(
        [
          { setId: 'claimed', owned: 9, total: 9 },
          { setId: 'claimable', owned: 9, total: 9 },
          { setId: 'one-away', owned: 8, total: 9 },
          { setId: 'empty-zero', owned: 0, total: 0 },
        ],
        new Set(['claimed']),
      ),
    ).toBe(1)
  })

  it('normalizes reward labels for compact journal display', () => {
    expect(normalizeRewardLabel('Free Spins')).toBe('Spins')
    expect(normalizeRewardLabel('Free SC')).toBe('SC')
    expect(normalizeRewardLabel('Gold Coins')).toBe('Gold Coins')
  })

  it('builds final-window vault previews with pack capping and no-pack copy', () => {
    const nowMs = Date.parse('2026-01-01T00:00:00.000Z')
    const endDate = new Date(nowMs + 1_000).toISOString()

    expect(
      buildVaultPreview({
        endDate,
        nowMs,
        seasonEnded: false,
        starBalance: 500,
        finalWindowMs: 2_000,
        starRate: 40,
        packCap: 3,
      }),
    ).toMatchObject({ starBalance: 500, previewPacks: 3, conversionText: '3 Trail Packs' })

    expect(
      buildVaultPreview({
        endDate,
        nowMs,
        seasonEnded: false,
        starBalance: 10,
        finalWindowMs: 2_000,
        starRate: 40,
        packCap: 3,
      }),
    ).toMatchObject({ starBalance: 10, previewPacks: 0, conversionText: 'nothing yet' })
  })

  it('hides vault preview outside final-window, after season end, or without stars', () => {
    const nowMs = Date.parse('2026-01-01T00:00:00.000Z')

    expect(
      buildVaultPreview({
        endDate: new Date(nowMs + 10_000).toISOString(),
        nowMs,
        seasonEnded: false,
        starBalance: 80,
        finalWindowMs: 2_000,
      }),
    ).toBeNull()
    expect(
      buildVaultPreview({
        endDate: new Date(nowMs + 1_000).toISOString(),
        nowMs,
        seasonEnded: true,
        starBalance: 80,
        finalWindowMs: 2_000,
      }),
    ).toBeNull()
    expect(
      buildVaultPreview({
        endDate: new Date(nowMs + 1_000).toISOString(),
        nowMs,
        seasonEnded: false,
        starBalance: 0,
        finalWindowMs: 2_000,
      }),
    ).toBeNull()
  })
})
