/**
 * Cosmetics Store (Series Frames)
 *
 * Durable career facts per brand (written by the Style Series store at
 * settlement — the weekly series state itself is wiped on week rolls) and the
 * account-level equipped frame. Unlocks merge facts across ALL brands:
 * cosmetics travel; a championship anywhere is a championship everywhere.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands'
import {
  EMPTY_FACTS,
  mergeFacts,
  newlyUnlockedFrame,
  unlockedFrames,
  type SeriesCareerFacts,
  type SeriesFrameId,
} from '@/app/data/prototypes/seriesFrames'

interface CosmeticsState {
  facts: Partial<Record<BrandId, SeriesCareerFacts>>
  /** Account-level equipped frame (null = plain avatar). */
  equippedFrame: SeriesFrameId | null
  /** Transient: frame newly unlocked by the latest fact merge (ceremony line). */
  recentUnlock: SeriesFrameId | null
}

interface CosmeticsActions {
  /** Monotonic fact recording — called by the series store at settlement. */
  noteSeriesFacts: (brandId: BrandId, incoming: Partial<SeriesCareerFacts>) => void
  equipFrame: (frame: SeriesFrameId | null) => void
  /** Clears the transient unlock marker (ceremony seen). */
  clearRecentUnlock: () => void
  reset: () => void
}

type CosmeticsStore = CosmeticsState & CosmeticsActions

/**
 * Provides the Series Frames cosmetics store for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useCosmeticsStore = create<CosmeticsStore>()(
  persist(
    (set, get) => ({
      facts: {},
      equippedFrame: null,
      recentUnlock: null,

      noteSeriesFacts: (brandId, incoming) => {
        const current = get().facts[brandId] ?? EMPTY_FACTS
        const merged = mergeFacts(current, incoming)
        if (merged.bankedResult === current.bankedResult && merged.bestRank === current.bestRank) return

        const accountBefore = mergedCareerFacts(get().facts)
        const nextFacts = { ...get().facts, [brandId]: merged }
        const unlock = newlyUnlockedFrame(accountBefore, mergedCareerFacts(nextFacts))
        set((s) => ({
          facts: { ...s.facts, [brandId]: merged },
          recentUnlock: unlock?.id ?? s.recentUnlock,
        }))
      },

      equipFrame: (frame) => {
        set({ equippedFrame: frame })
      },

      clearRecentUnlock: () => {
        set({ recentUnlock: null })
      },

      reset: () => {
        set({ facts: {}, equippedFrame: null, recentUnlock: null })
      },
    }),
    {
      name: 'cosmetics-state',
      version: 1,
      partialize: (state) => ({ facts: state.facts, equippedFrame: state.equippedFrame }),
    },
  ),
)

/** Returns account-merged career facts across all brands. */
export function mergedCareerFacts(facts: CosmeticsState['facts']): SeriesCareerFacts {
  return Object.values(facts).reduce<SeriesCareerFacts>((acc, brandFacts) => mergeFacts(acc, brandFacts), EMPTY_FACTS)
}

/** Hook: account-wide unlocked frame ids. */
export function useUnlockedFrames(): SeriesFrameId[] {
  const facts = useCosmeticsStore((state) => state.facts)
  return unlockedFrames(mergedCareerFacts(facts))
}

/** Hook: the equipped frame id (null = none). */
export function useEquippedFrame(): SeriesFrameId | null {
  return useCosmeticsStore((state) => state.equippedFrame)
}

/** Hook: stable cosmetics actions. */
export function useCosmeticsActions() {
  return useCosmeticsStore(
    useShallow((state) => ({
      noteSeriesFacts: state.noteSeriesFacts,
      equipFrame: state.equipFrame,
      clearRecentUnlock: state.clearRecentUnlock,
      reset: state.reset,
    })),
  )
}
