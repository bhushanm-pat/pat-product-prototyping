import { describe, expect, it } from 'vitest'
import { blankPrizeItem } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import {
  buildSegments,
  hasPrizeTableContent,
  itemHasError,
  parseRandomCount,
  prizeMasterTitle,
  prizeRewardSubtitle,
  RANDOM_COUNT_OPTIONS,
} from './PrizeItemsCard.model'

describe('PrizeItemsCard model', () => {
  it('projects prize item labels for rows and distribution segments', () => {
    const named = { ...blankPrizeItem(1, 40), name: 'Grand spin' }
    const unnamed = blankPrizeItem(2, 60)

    expect(buildSegments([named, unnamed])).toEqual([
      { id: '0', value: 40, label: 'Grand spin' },
      { id: '1', value: 60, label: 'Item 2' },
    ])
    expect(prizeMasterTitle(unnamed, 1)).toBe('Prize 2')
    expect(prizeRewardSubtitle(unnamed)).toBe('0 rewards')
  })

  it('detects item errors across direct fields and nested reward errors', () => {
    expect(itemHasError({ name: 'Required' })).toBe(true)
    expect(itemHasError({ rewards: { list: undefined, perReward: new Map([[0, { amount: 'Required' }]]) } })).toBe(true)
    expect(itemHasError({ rewards: { list: undefined, perReward: new Map() } })).toBe(false)
  })

  it('detects whether random generation would replace authored content', () => {
    expect(hasPrizeTableContent([blankPrizeItem(1, 50)])).toBe(false)
    expect(hasPrizeTableContent([{ ...blankPrizeItem(1, 50), rewardCodes: ['reward-code'] }])).toBe(true)
  })

  it('builds random-count options and ignores invalid picker values', () => {
    expect(RANDOM_COUNT_OPTIONS[0]).toEqual({ value: '3', label: 'Random 3 items' })
    expect(RANDOM_COUNT_OPTIONS.at(-1)).toEqual({ value: '8', label: 'Random 8 items' })
    expect(parseRandomCount('2')).toBeNull()
    expect(parseRandomCount('8.5')).toBeNull()
    expect(parseRandomCount('9')).toBeNull()
    expect(parseRandomCount('5')).toBe(5)
  })
})
