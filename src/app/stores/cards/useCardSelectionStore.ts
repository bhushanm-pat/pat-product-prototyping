/**
 * Card Selection Store
 *
 * Reusable store for selecting cards from the album for an action.
 * Currently used for recycling duplicates into Stars.
 * Designed to also support future trading and gifting flows.
 *
 * The store tracks which cards are selected and how many copies,
 * calculates Stars preview for recycle mode, and enforces
 * selection limits based on owned card counts.
 *
 * @example
 * ```tsx
 * const { mode } = useCardSelectionMode()
 * const { selections, totalStars, totalCards } = useCardSelectionData()
 * const { enterMode, exitMode, selectCard, deselectCard } = useCardSelectionActions()
 * ```
 */

import { useMemo } from 'react'
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { useBrandStore } from '@/app/brands/brandStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { selectActiveAlbumForBrand, useAlbumStore } from '../albums/useAlbumStore'
import { getEffectiveStarValue } from '../albums/starConstants'
import type { AlbumCard, AlbumSet } from '../albums/albumTypes'

export { STAR_VALUES, getEffectiveStarValue } from '../albums/starConstants'

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */

/** Action modes — extensible for future features */
export type CardSelectionMode = 'idle' | 'recycle' | 'trade' | 'gift'

interface CardSelection {
  count: number
  rarity: 1 | 2 | 3 | 4 | 5
}

/* ═══════════════════════════════════════════════════
   STORE
   ═══════════════════════════════════════════════════ */

interface CardSelectionState {
  mode: CardSelectionMode
  /** cardId → { count selected, rarity } */
  selections: Map<string, CardSelection>
  /** Which set is currently in selection mode (null = album-wide) */
  activeSetId: string | null
}

interface CardSelectionActions {
  /** Enter a selection mode, optionally scoped to a set */
  enterMode: (mode: CardSelectionMode, setId?: string) => void
  /** Exit selection mode and clear all selections */
  exitMode: () => void
  /** Select 1 copy of a card for the current action */
  selectCard: (cardId: string, rarity: 1 | 2 | 3 | 4 | 5) => void
  /** Deselect 1 copy of a card */
  deselectCard: (cardId: string) => void
  /** Select all recyclable duplicates in a specific set */
  selectAllInSet: (setId: string) => void
  /** Clear selections for a specific set */
  clearSetSelections: (setId: string) => void
  /** Select all recyclable duplicates across the entire active album */
  selectAllInAlbum: () => void
  /** Restore the store to its initial state (for test cleanup) */
  reset: () => void
}

type CardSelectionStore = CardSelectionState & CardSelectionActions

/** Get the maximum number of copies that can be selected for recycling */
function getRecyclableCount(cardId: string): number {
  const entry = useAlbumStore.getState().ownedCards.get(cardId)
  if (!entry) return 0
  // Always keep at least 1 copy
  return Math.max(0, entry.count - 1)
}

function addRecyclableCard(newSelections: Map<string, CardSelection>, card: AlbumCard): void {
  const recyclable = getRecyclableCount(card.id)
  if (recyclable > 0) {
    newSelections.set(card.id, { count: recyclable, rarity: card.rarity })
  }
}

function addRecyclableCards(newSelections: Map<string, CardSelection>, cards: AlbumCard[]): void {
  cards.forEach((card) => {
    addRecyclableCard(newSelections, card)
  })
}

function findAlbumSet(setId: string): AlbumSet | undefined {
  for (const album of useAlbumStore.getState().albums) {
    const albumSet = album.sets.find((s) => s.id === setId)
    if (albumSet) return albumSet
  }

  return undefined
}

/**
 * Provides the use Card Selection Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useCardSelectionStore = create<CardSelectionStore>((set, get) => ({
  mode: 'idle',
  selections: new Map(),
  activeSetId: null,

  enterMode: (mode, setId) => {
    set({ mode, selections: new Map(), activeSetId: setId ?? null })
  },

  exitMode: () => {
    set({ mode: 'idle', selections: new Map(), activeSetId: null })
  },

  selectCard: (cardId, rarity) => {
    const state = get()
    if (state.mode === 'idle') return

    const recyclable = getRecyclableCount(cardId)
    const current = state.selections.get(cardId)
    const currentCount = current?.count ?? 0

    if (currentCount >= recyclable) return

    const newSelections = new Map(state.selections)
    newSelections.set(cardId, { count: currentCount + 1, rarity })
    set({ selections: newSelections })
  },

  deselectCard: (cardId) => {
    const state = get()
    const current = state.selections.get(cardId)
    if (!current || current.count <= 0) return

    const newSelections = new Map(state.selections)
    if (current.count === 1) {
      newSelections.delete(cardId)
    } else {
      newSelections.set(cardId, { ...current, count: current.count - 1 })
    }
    set({ selections: newSelections })
  },

  selectAllInSet: (setId) => {
    const state = get()
    if (state.mode === 'idle') return

    const newSelections = new Map(state.selections)
    const albumSet = findAlbumSet(setId)
    if (albumSet) addRecyclableCards(newSelections, albumSet.cards)

    set({ selections: newSelections })
  },

  clearSetSelections: (setId) => {
    const state = get()
    const albumState = useAlbumStore.getState()
    const newSelections = new Map(state.selections)

    for (const album of albumState.albums) {
      const albumSet = album.sets.find((s) => s.id === setId)
      if (albumSet) {
        for (const card of albumSet.cards) {
          newSelections.delete(card.id)
        }
        break
      }
    }

    set({ selections: newSelections })
  },

  selectAllInAlbum: () => {
    const state = get()
    if (state.mode === 'idle') return

    const albumState = useAlbumStore.getState()
    // Brand-aware active album (two albums can be 'active' at once: the
    // generic one and a brand-targeted one — find-first picks wrong on MB).
    const activeAlbum = selectActiveAlbumForBrand(albumState.albums, useBrandStore.getState().activeBrandId)
    if (!activeAlbum) return

    const newSelections = new Map(state.selections)

    activeAlbum.sets.forEach((albumSet) => {
      addRecyclableCards(newSelections, albumSet.cards)
    })

    set({ selections: newSelections })
  },

  reset: () => {
    set({ mode: 'idle', selections: new Map(), activeSetId: null })
  },
}))

/* ═══════════════════════════════════════════════════
   SELECTOR HOOKS
   ═══════════════════════════════════════════════════ */

/** Current selection mode */
export function useCardSelectionMode() {
  return useCardSelectionStore(
    useShallow((s) => ({
      mode: s.mode,
      activeSetId: s.activeSetId,
    })),
  )
}

/** Selection data with computed totals (Double Stars windows applied — preview matches credit) */
export function useCardSelectionData() {
  const selections = useCardSelectionStore((s) => s.selections)
  const albumId = useActiveAlbumIdForSelection()
  const { nowMs } = useCurrentTime()
  usePromoSchedule()

  return useMemo(() => {
    let totalStars = 0
    let totalCards = 0

    for (const [, sel] of selections) {
      totalCards += sel.count
      totalStars += sel.count * getEffectiveStarValue(sel.rarity, albumId, nowMs)
    }

    return { selections, totalStars, totalCards }
  }, [selections, albumId, nowMs])
}

/** Active album id for the current brand (selection flows always act on it). */
function useActiveAlbumIdForSelection(): string | undefined {
  const albums = useAlbumStore((s) => s.albums)
  const brandId = useBrandStore((s) => s.activeBrandId)
  return selectActiveAlbumForBrand(albums, brandId)?.id
}

/** All actions (stable references) */
export function useCardSelectionActions() {
  return useCardSelectionStore(
    useShallow((s) => ({
      enterMode: s.enterMode,
      exitMode: s.exitMode,
      selectCard: s.selectCard,
      deselectCard: s.deselectCard,
      selectAllInSet: s.selectAllInSet,
      clearSetSelections: s.clearSetSelections,
      selectAllInAlbum: s.selectAllInAlbum,
      reset: s.reset,
    })),
  )
}

/** Whether a specific card has any selections */
export function useCardSelectedCount(cardId: string): number {
  return useCardSelectionStore((s) => s.selections.get(cardId)?.count ?? 0)
}

/** How many more copies of a card can be selected */
export function useCardSelectableCount(cardId: string): number {
  const selectedCount = useCardSelectionStore((s) => s.selections.get(cardId)?.count ?? 0)
  const ownedCount = useAlbumStore((s) => s.ownedCards.get(cardId)?.count ?? 0)
  const recyclable = Math.max(0, ownedCount - 1)
  return Math.max(0, recyclable - selectedCount)
}

/** Get recyclable summary for the entire active album (for StarExchange; Double Stars windows applied) */
export function useAlbumRecyclableSummary() {
  const { ownedCards, albums } = useAlbumStore(useShallow((s) => ({ ownedCards: s.ownedCards, albums: s.albums })))
  const brandId = useBrandStore((s) => s.activeBrandId)
  const { nowMs } = useCurrentTime()
  usePromoSchedule()

  return useMemo(() => {
    // Brand-aware active album — find-first picks the generic album on MB.
    const activeAlbum = selectActiveAlbumForBrand(albums, brandId)
    if (!activeAlbum) return { sets: [], totalCards: 0, totalStars: 0 }

    let totalCards = 0
    let totalStars = 0
    const sets: { setId: string; setName: string; dupeCount: number; starValue: number }[] = []

    for (const albumSet of activeAlbum.sets) {
      let setDupes = 0
      let setStars = 0

      for (const card of albumSet.cards) {
        const entry = ownedCards.get(card.id)
        if (entry && entry.count > 1) {
          const recyclable = entry.count - 1
          setDupes += recyclable
          setStars += recyclable * getEffectiveStarValue(card.rarity, activeAlbum.id, nowMs)
        }
      }

      if (setDupes > 0) {
        sets.push({ setId: albumSet.id, setName: albumSet.name, dupeCount: setDupes, starValue: setStars })
        totalCards += setDupes
        totalStars += setStars
      }
    }

    return { sets, totalCards, totalStars }
  }, [ownedCards, albums, brandId, nowMs])
}
