/**
 * Welcome Back Store
 *
 * Per-brand absence tracking and the one-shot return-brief episode.
 *
 * Invariants (design rev 2):
 * - `checkIn` READS the lapse from the stored `lastSeenAt` BEFORE marking it
 *   (W2) — and runs from both the lobby and the game page (R1), so deep-link
 *   returns can never produce stale absence claims.
 * - An episode freezes `absenceDays`/`windowStartMs` at creation; the
 *   greeting stays past-tense-truthful no matter when the lobby is visited.
 * - An episode opens only when the brief has ≥1 actionable element beyond
 *   the gift (R5) — a content-free brief never replaces the lobby rails.
 * - The gift is flat GC, claimable once per episode; dismissing forfeits it
 *   quietly (W5). No SC anywhere (HC-4 trivially clean).
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands'
import { isWelcomeBackSupported, LAPSE_THRESHOLD_MS, RETURN_GIFT_GC } from '@/app/data/prototypes/welcomeBack'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

/** One return-brief episode (frozen at creation). */
export interface WelcomeBackEpisode {
  /** Creation timestamp — also the episode id. */
  id: number
  /** Whole days away, frozen at creation (past-tense copy source). */
  absenceDays: number
  /** Digest window start = the lastSeenAt the player returned from. */
  windowStartMs: number
  claimed: boolean
  resolved: boolean
}

interface WelcomeBackBrandState {
  /** 0 = no baseline yet (first visit never opens an episode). */
  lastSeenAt: number
  episode: WelcomeBackEpisode | null
}

interface WelcomeBackState {
  brands: Partial<Record<BrandId, WelcomeBackBrandState>>
}

interface WelcomeBackActions {
  /**
   * Records activity. Opens an episode when the stored absence is ≥ the
   * lapse threshold AND the caller confirms the brief would have actionable
   * content (R5). Always marks `lastSeenAt` after reading.
   */
  checkIn: (brandId: BrandId, hasActionableContent: boolean) => void
  /** Credits the flat return gift once per episode. */
  claimGift: (brandId: BrandId) => void
  /** Resolves the episode (dismiss or route taken); rails return. */
  resolve: (brandId: BrandId) => void
  /** Demo/e2e: place the last-seen timestamp. */
  setLastSeenAt: (brandId: BrandId, ms: number) => void
  reset: () => void
}

type WelcomeBackStore = WelcomeBackState & WelcomeBackActions

/**
 * Provides the Welcome Back store for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useWelcomeBackStore = create<WelcomeBackStore>()(
  persist(
    (set, get) => ({
      brands: {},

      checkIn: (brandId, hasActionableContent) => {
        if (!isWelcomeBackSupported(brandId)) return
        const now = Date.now()
        const state = get().brands[brandId] ?? { lastSeenAt: 0, episode: null }

        // Read the lapse BEFORE marking (W2). First visit: baseline only.
        const lapsed = state.lastSeenAt > 0 && now - state.lastSeenAt >= LAPSE_THRESHOLD_MS
        const hasOpenEpisode = state.episode !== null && !state.episode.resolved

        const episode =
          lapsed && !hasOpenEpisode && hasActionableContent
            ? {
                id: now,
                absenceDays: Math.floor((now - state.lastSeenAt) / 86_400_000),
                windowStartMs: state.lastSeenAt,
                claimed: false,
                resolved: false,
              }
            : state.episode

        set((s) => ({
          brands: { ...s.brands, [brandId]: { lastSeenAt: now, episode } },
        }))
      },

      claimGift: (brandId) => {
        const state = get().brands[brandId]
        const episode = state?.episode
        if (!state || !episode || episode.resolved || episode.claimed) return

        useWalletStore.getState().addGC(RETURN_GIFT_GC)
        set((s) => ({
          brands: {
            ...s.brands,
            [brandId]: { ...state, episode: { ...episode, claimed: true } },
          },
        }))
      },

      resolve: (brandId) => {
        const state = get().brands[brandId]
        const episode = state?.episode
        if (!state || !episode || episode.resolved) return
        set((s) => ({
          brands: {
            ...s.brands,
            [brandId]: { ...state, episode: { ...episode, resolved: true } },
          },
        }))
      },

      setLastSeenAt: (brandId, ms) => {
        const state = get().brands[brandId] ?? { lastSeenAt: 0, episode: null }
        set((s) => ({ brands: { ...s.brands, [brandId]: { ...state, lastSeenAt: ms } } }))
      },

      reset: () => {
        set({ brands: {} })
      },
    }),
    {
      name: 'welcome-back-state',
      version: 1,
      partialize: (state) => ({ brands: state.brands }),
    },
  ),
)

/** Hook: the unresolved episode for a brand (null when rails should render). */
export function useWelcomeBackEpisode(brandId: BrandId): WelcomeBackEpisode | null {
  return useWelcomeBackStore((state) => {
    const episode = state.brands[brandId]?.episode ?? null
    return episode !== null && !episode.resolved ? episode : null
  })
}

/** Hook: stable action set. */
export function useWelcomeBackActions() {
  return useWelcomeBackStore(
    useShallow((state) => ({
      checkIn: state.checkIn,
      claimGift: state.claimGift,
      resolve: state.resolve,
      setLastSeenAt: state.setLastSeenAt,
      reset: state.reset,
    })),
  )
}
