import { describe, expect, it } from 'vitest'

import {
  getPrizeTableItemByWinningIndex,
  getPrizeTableItemsByRank,
  prizeTableToSegments,
  type PrizeTable,
} from '@/app/types/random-reward'

describe('random reward type helpers', () => {
  it('converts prize table items by rank without mutating input order', () => {
    const prizeTable: PrizeTable = {
      code: 'daily-wheel',
      items: [
        {
          code: 'second',
          name: 'Second',
          rank: 2,
          probability: 1,
          prizes: [{ code: 'second-gc', featureKey: 'gc', data: { gcAmount: 250 } }],
        },
        {
          code: 'first',
          name: 'First',
          rank: 1,
          probability: 1,
          prizes: [{ code: 'first-sc', featureKey: 'sc', data: { scAmount: 1 } }],
        },
      ],
    }

    const originalOrder = prizeTable.items.map((item) => item.code)

    expect(prizeTableToSegments(prizeTable)).toEqual([
      { index: 0, labels: ['SC 1'], iconKey: 'sc' },
      { index: 1, labels: ['GC 250'], iconKey: 'gc' },
    ])
    expect(prizeTable.items.map((item) => item.code)).toEqual(originalOrder)
  })

  it('resolves winning segment index from rank-ordered items without mutating input', () => {
    const prizeTable: PrizeTable = {
      code: 'daily-wheel',
      items: [
        {
          code: 'second',
          name: 'Second',
          rank: 2,
          probability: 1,
          prizes: [],
        },
        {
          code: 'first',
          name: 'First',
          rank: 1,
          probability: 1,
          prizes: [],
        },
      ],
    }

    const originalOrder = prizeTable.items.map((item) => item.code)

    expect(getPrizeTableItemsByRank(prizeTable).map((item) => item.code)).toEqual(['first', 'second'])
    expect(getPrizeTableItemByWinningIndex(prizeTable, 0)?.code).toBe('first')
    expect(getPrizeTableItemByWinningIndex(prizeTable, 99)).toBeNull()
    expect(prizeTable.items.map((item) => item.code)).toEqual(originalOrder)
  })
})
