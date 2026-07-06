import { describe, expect, it } from 'vitest'

import { generateRandomPrizes, getPrizeDisplayInfo } from '@/demo-ui/lib/prizeGenerator'
import type { PrizeConfig } from '@/app/randomreward-simulator'

function queuedRng(values: readonly number[]): () => number {
  let index = 0
  return () => {
    const value = values[index] ?? 0
    index += 1
    return value
  }
}

describe('prizeGenerator display info', () => {
  it('uses demo-ui token references for prize colors', () => {
    const prizeTypes: PrizeConfig['type'][] = [
      'GC',
      'SC',
      'FREE_SPINS',
      'XP',
      'PURCHASE_OFFER',
      'COLLECTIBLE_PACK',
      'AVATAR_FRAME',
      'AVATAR',
      'NO_WIN',
    ]

    for (const type of prizeTypes) {
      expect(getPrizeDisplayInfo({ type }).color).toMatch(/^var\(--token-prize-[a-z-]+\)$/)
    }
  })
})

describe('generateRandomPrizes', () => {
  it('uses injected rng for count, shuffle, and payload generation', () => {
    const prizes = generateRandomPrizes({ rng: queuedRng(Array.from({ length: 32 }, () => 0)) })

    expect(prizes).toEqual([
      { type: 'SC', label: '25 SC', weight: 23, amount: 25 },
      { type: 'SC', label: '10 SC', weight: 34, amount: 10 },
      { type: 'SC', label: '5 SC', weight: 43, amount: 5 },
    ])
  })

  it('keeps the legacy count and seed signature equivalent to options', () => {
    expect(generateRandomPrizes(5, 1234)).toEqual(generateRandomPrizes({ count: 5, seed: 1234 }))
  })
})
