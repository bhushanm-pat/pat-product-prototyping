import { beforeEach, describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import { useBrandStore } from '@/app/brands/brandStore'
import { selectActiveAlbumForBrand, useAlbumStore } from '../albums/useAlbumStore'
import { useCardSelectionStore } from '../cards/useCardSelectionStore'
import { STAR_VALUES } from '../albums/starConstants'

/** The album selection flows act on: the current brand's active album. */
function getBrandActiveAlbum() {
  const { albums } = useAlbumStore.getState()
  return selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)!
}

/**
 * Seed a card with duplicates so it becomes recyclable.
 * Returns the card ID used.
 */
function seedCardWithDupes(cardId: string, count: number): string {
  const albumState = useAlbumStore.getState()
  const newOwned = new Map(albumState.ownedCards)
  newOwned.set(cardId, { cardId, count, isNew: false })
  useAlbumStore.setState({ ownedCards: newOwned })
  return cardId
}

/** Find a real card ID from the album data */
function getFirstCardFromActiveAlbum(): { id: string; rarity: 1 | 2 | 3 | 4 | 5; setId: string } {
  const active = getBrandActiveAlbum()
  const set0 = nth(active.sets, 0)
  const card = nth(set0.cards, 0)
  return { id: card.id, rarity: card.rarity, setId: set0.id }
}

describe('useCardSelectionStore', () => {
  beforeEach(() => {
    useCardSelectionStore.getState().reset()
    // Reset album store stars and owned cards to initial
    useAlbumStore.setState({ stars: 0 })
  })

  describe('enterMode / exitMode', () => {
    it('enters recycle mode and sets activeSetId', () => {
      const store = useCardSelectionStore.getState()
      store.enterMode('recycle', 'set-1')

      const state = useCardSelectionStore.getState()
      expect(state.mode).toBe('recycle')
      expect(state.activeSetId).toBe('set-1')
      expect(state.selections.size).toBe(0)
    })

    it('enters trade mode without setId (album-wide)', () => {
      useCardSelectionStore.getState().enterMode('trade')
      expect(useCardSelectionStore.getState().mode).toBe('trade')
      expect(useCardSelectionStore.getState().activeSetId).toBeNull()
    })

    it('exitMode clears mode, selections, and activeSetId', () => {
      const store = useCardSelectionStore.getState()
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 5)

      store.enterMode('recycle', 'set-1')
      store.selectCard(id, rarity)
      expect(useCardSelectionStore.getState().selections.size).toBe(1)

      store.exitMode()

      const after = useCardSelectionStore.getState()
      expect(after.mode).toBe('idle')
      expect(after.selections.size).toBe(0)
      expect(after.activeSetId).toBeNull()
    })
  })

  describe('selectCard / deselectCard', () => {
    it('ignores select when mode is idle', () => {
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 3)

      useCardSelectionStore.getState().selectCard(id, rarity)
      expect(useCardSelectionStore.getState().selections.size).toBe(0)
    })

    it('selects a card in recycle mode, incrementing count', () => {
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 4) // 3 recyclable (count - 1)

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(id, rarity)
      store.selectCard(id, rarity)

      const sel = useCardSelectionStore.getState().selections.get(id)
      expect(sel?.count).toBe(2)
      expect(sel?.rarity).toBe(rarity)
    })

    it('does not exceed recyclable limit (keeps 1 copy)', () => {
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 3) // 2 recyclable

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(id, rarity)
      store.selectCard(id, rarity)
      store.selectCard(id, rarity) // This should be ignored

      expect(useCardSelectionStore.getState().selections.get(id)?.count).toBe(2)
    })

    it('cannot select a card with only 1 copy (nothing recyclable)', () => {
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 1)

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(id, rarity)

      expect(useCardSelectionStore.getState().selections.size).toBe(0)
    })

    it('deselects a card, removing entry when count reaches 0', () => {
      const { id, rarity } = getFirstCardFromActiveAlbum()
      seedCardWithDupes(id, 3)

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(id, rarity)
      expect(useCardSelectionStore.getState().selections.size).toBe(1)

      store.deselectCard(id)
      expect(useCardSelectionStore.getState().selections.size).toBe(0)
    })

    it('deselect on non-existent selection is a no-op', () => {
      useCardSelectionStore.getState().enterMode('recycle')
      useCardSelectionStore.getState().deselectCard('nonexistent')
      expect(useCardSelectionStore.getState().selections.size).toBe(0)
    })
  })

  describe('selectAllInSet', () => {
    it('selects all recyclable cards in a set (max dupes per card)', () => {
      const { albums } = useAlbumStore.getState()
      const active = albums.find((a) => a.status === 'active')!
      const set = nth(active.sets, 0)
      const card0 = nth(set.cards, 0)
      const card1 = nth(set.cards, 1)
      const card2 = nth(set.cards, 2)

      // Seed 3 cards with varying dupe counts
      seedCardWithDupes(card0.id, 4) // 3 recyclable
      seedCardWithDupes(card1.id, 2) // 1 recyclable
      seedCardWithDupes(card2.id, 1) // 0 recyclable

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectAllInSet(set.id)

      const state = useCardSelectionStore.getState()
      expect(state.selections.get(card0.id)?.count).toBe(3)
      expect(state.selections.get(card1.id)?.count).toBe(1)
      expect(state.selections.has(card2.id)).toBe(false)
    })
  })

  describe('clearSetSelections', () => {
    it('removes selections only for cards in the specified set', () => {
      const { albums } = useAlbumStore.getState()
      const active = albums.find((a) => a.status === 'active')!
      const set0 = nth(active.sets, 0)
      const set1 = nth(active.sets, 1)
      const set0card0 = nth(set0.cards, 0)
      const set1card0 = nth(set1.cards, 0)

      seedCardWithDupes(set0card0.id, 3)
      seedCardWithDupes(set1card0.id, 3)

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(set0card0.id, set0card0.rarity)
      store.selectCard(set1card0.id, set1card0.rarity)
      expect(useCardSelectionStore.getState().selections.size).toBe(2)

      store.clearSetSelections(set0.id)

      const after = useCardSelectionStore.getState()
      expect(after.selections.has(set0card0.id)).toBe(false)
      expect(after.selections.has(set1card0.id)).toBe(true)
    })
  })

  describe('selectAllInAlbum', () => {
    it('selects all recyclable duplicates across the active album', () => {
      // Brand-aware: the action operates on the current brand's active album
      // (find-first-active used to pick the MB-targeted frontier album even
      // on PlayFame — pre-existing bug fixed with the Town Events cycle).
      const active = getBrandActiveAlbum()

      // Seed dupes across multiple sets
      for (const albumSet of active.sets) {
        seedCardWithDupes(nth(albumSet.cards, 0).id, 3)
      }

      // Calculate expected total from current ownedCards state
      const currentOwned = useAlbumStore.getState().ownedCards
      let totalExpectedCards = 0
      for (const albumSet of active.sets) {
        for (const card of albumSet.cards) {
          const entry = currentOwned.get(card.id)
          if (entry && entry.count > 1) totalExpectedCards += entry.count - 1
        }
      }

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectAllInAlbum()

      const state = useCardSelectionStore.getState()
      let actualTotal = 0
      for (const [, sel] of state.selections) {
        actualTotal += sel.count
      }
      expect(actualTotal).toBe(totalExpectedCards)
      // Confirm the test fixture has recyclable cards
      expect(actualTotal > 0).toBe(true)
    })

    it('does nothing when mode is idle', () => {
      useCardSelectionStore.getState().selectAllInAlbum()
      expect(useCardSelectionStore.getState().selections.size).toBe(0)
    })
  })

  describe('star calculation', () => {
    it('totalStars matches sum of selected cards × rarity values', () => {
      const { albums } = useAlbumStore.getState()
      const active = albums.find((a) => a.status === 'active')!
      const card = nth(nth(active.sets, 0).cards, 0)
      seedCardWithDupes(card.id, 5)

      const store = useCardSelectionStore.getState()
      store.enterMode('recycle')
      store.selectCard(card.id, card.rarity)
      store.selectCard(card.id, card.rarity)

      // Manually compute expected
      const expected = 2 * STAR_VALUES[card.rarity]

      // Read selections and compute like the hook does
      const { selections } = useCardSelectionStore.getState()
      let totalStars = 0
      for (const [, sel] of selections) {
        totalStars += sel.count * STAR_VALUES[sel.rarity]
      }

      expect(totalStars).toBe(expected)
    })
  })
})
