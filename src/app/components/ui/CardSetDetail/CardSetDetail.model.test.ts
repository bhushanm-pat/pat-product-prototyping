import { describe, expect, it } from 'vitest'
import {
  buildCardSetProgress,
  cardSetBannerSubtitle,
  claimAnimationDurationMs,
  hasRecyclableCard,
  recycleAvailableCount,
} from './CardSetDetail.model'

describe('CardSetDetail model', () => {
  it('normalizes progress and completion state', () => {
    expect(buildCardSetProgress(8, 9)).toEqual({ owned: 8, total: 9, isComplete: false, percent: 89 })
    expect(buildCardSetProgress(9, 9)).toEqual({ owned: 9, total: 9, isComplete: true, percent: 100 })
    expect(buildCardSetProgress(1, 0)).toEqual({ owned: 1, total: 0, isComplete: false, percent: 0 })
  })

  it('selects banner subtitle copy for recycle and completion states', () => {
    expect(cardSetBannerSubtitle(true, false)).toBe('Select cards to recycle')
    expect(cardSetBannerSubtitle(false, true)).toBe('Set complete!')
    expect(cardSetBannerSubtitle(false, false)).toBe('Complete set to win')
  })

  it('calculates recycle availability from duplicate counts and selections', () => {
    expect(hasRecyclableCard([{ count: 1 }, { count: 2 }])).toBe(true)
    expect(recycleAvailableCount(4, 2)).toBe(1)
    expect(recycleAvailableCount(1, 3)).toBe(0)
  })

  it('calculates claim animation timing from reward count', () => {
    expect(claimAnimationDurationMs(3)).toBe(1060)
  })
})
