/**
 * Promo Schedule Store
 *
 * Holds the album promo ("Town Events") schedule the app surfaces and engine
 * hooks read from. Seeded from the shared `ALBUM_PROMO_SEED`; mutable only so
 * e2e/demo runs can seed deterministic windows (the trail-meter seeding
 * pattern) — there is no live backoffice wire by design.
 *
 * Engine hooks read through {@link getPromoEffectsNow} at action time (open,
 * spin, recycle) so effects can never outlive their window. Render surfaces
 * combine {@link usePromoSchedule} with `useCurrentTime` and the pure shared
 * resolvers.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  ALBUM_PROMO_SEED,
  NO_PROMO_EFFECTS,
  getLivePromos,
  resolvePromoEffects,
  type AlbumPromoConfig,
  type PromoEffects,
} from '@/shared/gamification/albumPromos'
import { CARD_COLLECTION_CONFIGS } from '@/shared/gamification/cardCollections'

interface PromoScheduleState {
  promos: AlbumPromoConfig[]
  /** Promo codes already announced to the player this app session. */
  announcedCodes: string[]
}

interface PromoScheduleActions {
  /** Replaces the schedule (demo/e2e seeding). */
  setPromos: (promos: AlbumPromoConfig[]) => void
  /** Records promo codes as announced so the lobby popup shows each once. */
  markAnnounced: (codes: readonly string[]) => void
  /** Restore the store to its seeded initial state (for test cleanup). */
  reset: () => void
}

type PromoScheduleStore = PromoScheduleState & PromoScheduleActions

function createInitialPromoScheduleState(): PromoScheduleState {
  return { promos: [...ALBUM_PROMO_SEED], announcedCodes: [] }
}

/**
 * Provides the promo schedule store for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const usePromoScheduleStore = create<PromoScheduleStore>((set) => ({
  ...createInitialPromoScheduleState(),

  setPromos: (promos) => {
    set({ promos })
  },

  markAnnounced: (codes) => {
    set((state) => ({
      announcedCodes: [...new Set([...state.announcedCodes, ...codes])],
    }))
  },

  reset: () => {
    set(createInitialPromoScheduleState())
  },
}))

/** Reactive schedule array for render surfaces. */
export function usePromoSchedule(): AlbumPromoConfig[] {
  return usePromoScheduleStore((s) => s.promos)
}

/** Reactive announced-codes list for the lobby announce gate. */
export function useAnnouncedCodes(): string[] {
  return usePromoScheduleStore((s) => s.announcedCodes)
}

/** Reactive stable promo-schedule actions for render surfaces. */
export function usePromoScheduleActions() {
  return usePromoScheduleStore(
    useShallow((s) => ({
      setPromos: s.setPromos,
      markAnnounced: s.markAnnounced,
      reset: s.reset,
    })),
  )
}

/**
 * Maps an app album id (`album-${code}`) back to its collection config code.
 *
 * @param albumId - App-side album id.
 * @returns The collection config code promos are authored against.
 */
export function albumCodeFromAlbumId(albumId: string): string {
  return albumId.startsWith('album-') ? albumId.slice('album-'.length) : albumId
}

/**
 * Maps a config-domain set code (what promos are authored against, e.g.
 * 'gold-rush') to the album-model set id the engine and views key on
 * (`${albumId}-set-${index}` per albumData's builder).
 *
 * @param albumId - App-side album id.
 * @param albumCode - Collection config code.
 * @param setCode - Config set code, or undefined.
 * @returns The album-model set id, or undefined when unmappable (fail closed).
 */
export function albumSetIdFromSetCode(
  albumId: string,
  albumCode: string,
  setCode: string | undefined,
): string | undefined {
  if (setCode === undefined) return undefined
  const config = CARD_COLLECTION_CONFIGS.find((c) => c.code === albumCode)
  const index = config?.sets.findIndex((set) => set.code === setCode) ?? -1
  return index >= 0 ? `${albumId}-set-${String(index)}` : undefined
}

/**
 * Resolves the combined live promo effects for an album at action time.
 * Non-hook read for store actions (pack open, spin, recycle). The spotlight
 * set code is translated into the album-model set id so engine and views can
 * compare it directly against `AlbumSet.id` / `AlbumCard.setId`.
 *
 * @param albumId - App-side album id (`album-${code}`).
 * @param nowMs - Current time in epoch milliseconds (defaults to now).
 * @returns Combined effects; `NO_PROMO_EFFECTS` when nothing is live.
 */
export function getPromoEffectsNow(albumId: string | undefined, nowMs: number = Date.now()): PromoEffects {
  if (albumId === undefined) return NO_PROMO_EFFECTS
  const albumCode = albumCodeFromAlbumId(albumId)
  const { promos } = usePromoScheduleStore.getState()
  const live = getLivePromos(promos, albumCode, nowMs)
  if (live.length === 0) return NO_PROMO_EFFECTS

  const effects = resolvePromoEffects(live)
  if (effects.spotlight === null) return effects

  const setId = albumSetIdFromSetCode(albumId, albumCode, effects.spotlight.setCode)
  return { ...effects, spotlight: setId === undefined ? null : { ...effects.spotlight, setCode: setId } }
}
