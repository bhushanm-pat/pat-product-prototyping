import { describe, expect, it } from 'vitest'

import { drawCards } from '@/app/components/card-pack/cardSets'

const ZERO_RNG = () => 0

const STAR_ONE_ONLY = {
  star1: 1,
  star2: 0,
  star3: 0,
  star4: 0,
  star5: 0,
}

describe('drawCards', () => {
  it('uses injected rng for rarity, card selection, and new-card marking', () => {
    const cards = drawCards(3, { probabilities: STAR_ONE_ONLY, guaranteedNewCards: 1 }, ZERO_RNG)

    expect(cards.map((card) => card.rarity)).toEqual([1, 1, 1])
    expect(cards.filter((card) => card.isNew)).toHaveLength(1)
    expect(cards[1]?.isNew).toBe(true)
  })

  it('enforces guaranteed minimum star with injected rng', () => {
    const cards = drawCards(2, { probabilities: STAR_ONE_ONLY, guaranteedMinStar: 5 }, ZERO_RNG)

    expect(cards.map((card) => card.rarity)).toEqual([1, 5])
  })

  it('returns an empty draw for zero cards', () => {
    expect(drawCards(0, undefined, ZERO_RNG)).toEqual([])
  })
})
