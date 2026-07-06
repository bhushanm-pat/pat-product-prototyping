import { describe, expect, it } from 'vitest'

import { blankPrizeItem } from './types'
import {
  addItem,
  equalize,
  equalizeRemainingInto,
  generateRandomPrizeTable,
  normalizeToHundred,
  probabilitySum,
  removeItemAt,
  remainingForItem,
  sumsToHundred,
  swapAt,
} from './probability'

function items(probabilities: readonly number[]) {
  return probabilities.map((probability, index) => ({
    ...blankPrizeItem(index + 1, probability),
    name: `Prize ${String(index + 1)}`,
  }))
}

describe('random-reward prize table probability helpers', () => {
  it('equalizes and normalizes probabilities to exactly 100 percent', () => {
    const equalized = equalize(items([0, 0, 0]))
    expect(equalized.map((item) => item.probability)).toEqual([33.333, 33.333, 33.334])
    expect(sumsToHundred(equalized)).toBe(true)

    const normalized = normalizeToHundred(items([1, 1, 2]))
    expect(normalized.map((item) => item.probability)).toEqual([25, 25, 50])
    expect(probabilitySum(normalized)).toBe(100)
  })

  it('keeps list operations ranked and inside hard item-count bounds', () => {
    const base = items([10, 20, 70])

    expect(swapAt(base, 0, 2).map((item) => [item.name, item.rank])).toEqual([
      ['Prize 3', 1],
      ['Prize 2', 2],
      ['Prize 1', 3],
    ])
    expect(removeItemAt(base, 1)).toHaveLength(3)
    expect(addItem(base)).toHaveLength(4)
  })

  it('pushes remaining probability into one item without changing siblings', () => {
    const base = items([10, 25, 25])

    expect(remainingForItem(base, 0)).toBe(40)
    expect(equalizeRemainingInto(base, 0).map((item) => item.probability)).toEqual([50, 25, 25])
  })

  it('generates deterministic random prize tables with exact probability totals', () => {
    const values = [0.2, 0.3, 0.5, 0.1, 0.6, 0.9]
    let index = 0
    const table = generateRandomPrizeTable(3, () => values[index++] ?? 0.1)

    expect(table).toHaveLength(3)
    expect(sumsToHundred(table)).toBe(true)
    expect(table.map((item) => item.draftRewards[0]?.type)).toEqual(['gc_coin', 'gc_coin', 'gc_coin'])
  })
})
