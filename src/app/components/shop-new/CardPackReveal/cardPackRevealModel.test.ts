import { describe, expect, it } from 'vitest'

import type { CardPackConfig } from '@/app/types/shopNew'
import { generateCardPackRevealCards } from './cardPackRevealModel'

function pack(overrides: Partial<CardPackConfig> = {}): CardPackConfig {
  return {
    rarity: 'epic',
    cardCount: 5,
    guaranteedRarity: 'epic',
    ...overrides,
  }
}

describe('cardPackRevealModel', () => {
  it('generates deterministic cards with an injected rng', () => {
    const cards = generateCardPackRevealCards([pack({ cardCount: 3, guaranteedRarity: 'rare' })], () => 0)

    expect(cards).toEqual([
      { id: 'card-0-0', name: 'Silver Dragon', rarity: 'rare', imageKey: 'rare' },
      { id: 'card-0-1', name: 'Bronze Shield', rarity: 'common', imageKey: 'common' },
      { id: 'card-0-2', name: 'Stone Golem', rarity: 'common', imageKey: 'common' },
    ])
  })

  it('includes one guaranteed-rarity card per pack', () => {
    const cards = generateCardPackRevealCards([pack({ cardCount: 4, guaranteedRarity: 'legendary' })], () => 0.5)

    expect(cards.filter((card) => card.rarity === 'legendary')).toHaveLength(1)
  })

  it('draws names without replacement while each rarity pool has fresh names', () => {
    const cards = generateCardPackRevealCards([pack({ cardCount: 5, guaranteedRarity: 'common' })], () => 0)
    const names = cards.map((card) => card.name)

    expect(new Set(names).size).toBe(names.length)
  })
})
