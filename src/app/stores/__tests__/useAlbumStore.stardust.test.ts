import { beforeEach, describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import { useBrandStore } from '@/app/brands/brandStore'
import { selectActiveAlbumForBrand, useAlbumStore } from '../albums/useAlbumStore'
import { STAR_VALUES } from '../albums/starConstants'

/** Seed a card as owned with a given count */
function seedOwned(cardId: string, count: number, rarity?: 1 | 2 | 3 | 4 | 5) {
  const state = useAlbumStore.getState()
  const newOwned = new Map(state.ownedCards)
  newOwned.set(cardId, { cardId, count, isNew: false })
  useAlbumStore.setState({ ownedCards: newOwned })
  if (rarity !== undefined) return { id: cardId, rarity }
}

function getFirstCard(): { id: string; rarity: 1 | 2 | 3 | 4 | 5 } {
  const { albums } = useAlbumStore.getState()
  const active = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)!
  const card = nth(nth(active.sets, 0).cards, 0)
  return { id: card.id, rarity: card.rarity }
}

describe('useAlbumStore — stars', () => {
  beforeEach(() => {
    useAlbumStore.setState({ stars: 0 })
  })

  describe('addStars', () => {
    it('increases star balance', () => {
      useAlbumStore.getState().addStars(50)
      expect(useAlbumStore.getState().stars).toBe(50)

      useAlbumStore.getState().addStars(25)
      expect(useAlbumStore.getState().stars).toBe(75)
    })

    it('ignores invalid star credits', () => {
      useAlbumStore.getState().addStars(50)

      useAlbumStore.getState().addStars(0)
      useAlbumStore.getState().addStars(-10)
      useAlbumStore.getState().addStars(Number.NaN)

      expect(useAlbumStore.getState().stars).toBe(50)
    })
  })

  describe('spendStars', () => {
    it('deducts stars when balance is sufficient', () => {
      useAlbumStore.getState().addStars(100)
      const result = useAlbumStore.getState().spendStars(40)

      expect(result).toBe(true)
      expect(useAlbumStore.getState().stars).toBe(60)
    })

    it('returns false and does not deduct when balance is insufficient', () => {
      useAlbumStore.getState().addStars(10)
      const result = useAlbumStore.getState().spendStars(50)

      expect(result).toBe(false)
      expect(useAlbumStore.getState().stars).toBe(10)
    })

    it('allows spending exact balance (zero remaining)', () => {
      useAlbumStore.getState().addStars(30)
      const result = useAlbumStore.getState().spendStars(30)

      expect(result).toBe(true)
      expect(useAlbumStore.getState().stars).toBe(0)
    })

    it('rejects invalid spend amounts without changing balance', () => {
      useAlbumStore.getState().addStars(30)

      expect(useAlbumStore.getState().spendStars(0)).toBe(false)
      expect(useAlbumStore.getState().spendStars(-10)).toBe(false)
      expect(useAlbumStore.getState().spendStars(Number.NaN)).toBe(false)

      expect(useAlbumStore.getState().stars).toBe(30)
    })
  })

  describe('recycleCards', () => {
    it('decrements owned card count and credits correct stars', () => {
      const { id, rarity } = getFirstCard()
      seedOwned(id, 5, rarity)

      const selections = new Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>()
      selections.set(id, { count: 3, rarity })

      const earned = useAlbumStore.getState().recycleCards(selections)

      expect(earned).toBe(3 * STAR_VALUES[rarity])
      expect(useAlbumStore.getState().stars).toBe(earned)
      expect(useAlbumStore.getState().ownedCards.get(id)?.count).toBe(2) // 5 - 3
    })

    it('always keeps at least 1 copy (caps recycle at count - 1)', () => {
      const { id, rarity } = getFirstCard()
      seedOwned(id, 3, rarity)

      const selections = new Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>()
      selections.set(id, { count: 10, rarity }) // Requesting more than possible

      useAlbumStore.getState().recycleCards(selections)

      // Should only recycle 2 (count 3 - keep 1)
      expect(useAlbumStore.getState().ownedCards.get(id)?.count).toBe(1)
      expect(useAlbumStore.getState().stars).toBe(2 * STAR_VALUES[rarity])
    })

    it('skips cards not in ownedCards map', () => {
      const selections = new Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>()
      selections.set('nonexistent-card', { count: 1, rarity: 3 })

      const earned = useAlbumStore.getState().recycleCards(selections)
      expect(earned).toBe(0)
      expect(useAlbumStore.getState().stars).toBe(0)
    })

    it('handles empty selections map', () => {
      const earned = useAlbumStore.getState().recycleCards(new Map())
      expect(earned).toBe(0)
    })

    it('accumulates stars across multiple recycle calls', () => {
      const { id, rarity } = getFirstCard()
      seedOwned(id, 10, rarity)

      const sel1 = new Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>()
      sel1.set(id, { count: 2, rarity })
      useAlbumStore.getState().recycleCards(sel1)

      const sel2 = new Map<string, { count: number; rarity: 1 | 2 | 3 | 4 | 5 }>()
      sel2.set(id, { count: 3, rarity })
      useAlbumStore.getState().recycleCards(sel2)

      expect(useAlbumStore.getState().stars).toBe(5 * STAR_VALUES[rarity])
      expect(useAlbumStore.getState().ownedCards.get(id)?.count).toBe(5) // 10 - 2 - 3
    })
  })

  describe('convertSeasonDuplicates', () => {
    it('converts all duplicate cards in active album to stars', () => {
      const { albums } = useAlbumStore.getState()
      const active = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)!
      const set0cards = nth(active.sets, 0).cards
      const card0 = nth(set0cards, 0)
      const card1 = nth(set0cards, 1)

      seedOwned(card0.id, 5, card0.rarity)
      seedOwned(card1.id, 3, card1.rarity)

      // Calculate expected from actual ownedCards (includes pre-seeded dupes)
      const ownedBefore = useAlbumStore.getState().ownedCards
      let expected = 0
      for (const albumSet of active.sets) {
        for (const card of albumSet.cards) {
          const entry = ownedBefore.get(card.id)
          if (entry && entry.count > 1) {
            expected += (entry.count - 1) * STAR_VALUES[card.rarity]
          }
        }
      }

      const earned = useAlbumStore.getState().convertSeasonDuplicates()

      expect(earned).toBe(expected)
      expect(useAlbumStore.getState().stars).toBe(expected)
      expect(useAlbumStore.getState().ownedCards.get(card0.id)?.count).toBe(1)
      expect(useAlbumStore.getState().ownedCards.get(card1.id)?.count).toBe(1)
    })

    it('returns 0 when no cards have duplicates', () => {
      const { albums } = useAlbumStore.getState()
      const active = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)!
      const card = nth(nth(active.sets, 0).cards, 0)

      seedOwned(card.id, 1, card.rarity)

      const earned = useAlbumStore.getState().convertSeasonDuplicates()
      expect(earned).toBe(0)
      expect(useAlbumStore.getState().stars).toBe(0)
    })

    it('does not touch cards from other albums', () => {
      // Seed a card not in any album
      seedOwned('non-album-card', 5)

      useAlbumStore.getState().convertSeasonDuplicates()

      // Non-album card should be untouched
      expect(useAlbumStore.getState().ownedCards.get('non-album-card')?.count).toBe(5)
    })
  })
})
