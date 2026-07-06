/**
 * Trail Meter Store
 *
 * Play-linked pack earn loop for the MegaBonanza Frontier Trail: settled
 * spins fill a meter; a full meter queues one Basic pack via the shared
 * card-pack store and resets. Grants are hard-capped per day and the cap is
 * always displayed (HC-3/HC-4: play-based progress, identical for payers and
 * non-payers, bounded SC exposure through the album's fixed set rewards).
 *
 * Spin source: the GamePage spin-complete chain (`SlotMachine.onSpinComplete`)
 * — platform-visible settled spins only, never in-game outcomes (HC-1).
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands/_types'
import {
  TRAIL_METER_DAILY_CAP,
  TRAIL_METER_TARGET,
  isFrontierTrailSupported,
} from '@/app/data/prototypes/frontierTrail'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { selectActiveAlbumForBrand, useActiveAlbum, useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { getPromoEffectsNow, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { getDailyBonusClaimDate } from '@/app/stores/features/useDailyBonusStore'

interface TrailMeterState {
  /** Settled spins accumulated toward the next pack (0..TRAIL_METER_TARGET-1). */
  ticks: number
  /** Meter packs granted on `capDay`. */
  dailyGrants: number
  /** Day (YYYY-MM-DD) the `dailyGrants` counter belongs to. */
  capDay: string | null
}

interface TrailMeterActions {
  /** Records one settled spin; grants a pack when the meter fills (no-op off-brand, capped, or without an active album). */
  recordSpin: (brandId: BrandId, now?: Date) => void
  /** Restore the store to its initial state (for test cleanup). */
  reset: () => void
}

type TrailMeterStore = TrailMeterState & TrailMeterActions

function createInitialTrailMeterState(): TrailMeterState {
  return { ticks: 0, dailyGrants: 0, capDay: null }
}

/**
 * Effective meter target at `nowMs`: the base target minus any live Bonus
 * Meter window's reduction (Town Events), floored at 1.
 *
 * @param albumId - Active album id the promos are resolved against.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Spins required to earn the next pack right now.
 */
export function getEffectiveTrailTarget(albumId: string | undefined, nowMs: number): number {
  const reduction = getPromoEffectsNow(albumId, nowMs).meterTargetReduction
  return Math.max(1, TRAIL_METER_TARGET - reduction)
}

/**
 * Provides the use Trail Meter Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useTrailMeterStore = create<TrailMeterStore>((set, get) => ({
  ...createInitialTrailMeterState(),

  recordSpin: (brandId, now = new Date()) => {
    if (!isFrontierTrailSupported(brandId)) return
    const albums = useAlbumStore.getState().albums
    const album = selectActiveAlbumForBrand(albums, brandId)
    if (!album) return

    const day = getDailyBonusClaimDate(now)
    const s = get()
    const dailyGrants = s.capDay === day ? s.dailyGrants : 0

    if (dailyGrants >= TRAIL_METER_DAILY_CAP) {
      // Honest cap: no accrual while capped — the strip shows the capped state.
      if (s.capDay !== day) set({ dailyGrants, capDay: day })
      return
    }

    // Bonus Meter window (Town Events): lower target while live, resolved at
    // action time. The daily cap above is untouched — events change pace,
    // never the SC-exposure bound (HC-4).
    const target = getEffectiveTrailTarget(album.id, now.getTime())

    const ticks = s.ticks + 1
    if (ticks < target) {
      set({ ticks, dailyGrants, capDay: day })
      return
    }

    // Meter full — queue the earned pack and reset for the next run.
    set({ ticks: 0, dailyGrants: dailyGrants + 1, capDay: day })
    const packStore = useCardPackStore.getState()
    packStore.addPack('basic')
    packStore.checkPendingPacks()
  },

  reset: () => {
    set(createInitialTrailMeterState())
  },
}))

/** Reactive meter data for the strip and the Journal tile. */
export function useTrailMeterData() {
  const album = useActiveAlbum()
  // Subscribe to the schedule and the minute clock so a Bonus Meter window
  // starting/ending mid-session updates the strip without a spin.
  usePromoSchedule()
  const { nowMs } = useCurrentTime()
  const base = useTrailMeterStore(
    useShallow((s) => {
      const today = getDailyBonusClaimDate()
      const dailyGrants = s.capDay === today ? s.dailyGrants : 0
      return {
        ticks: s.ticks,
        dailyGrants,
        dailyCap: TRAIL_METER_DAILY_CAP,
        isCapped: dailyGrants >= TRAIL_METER_DAILY_CAP,
      }
    }),
  )

  const target = getEffectiveTrailTarget(album?.id, nowMs)
  return {
    ...base,
    // Clamp for a mid-fill target drop (e.g. 11 ticks, target now 10): the
    // display never exceeds the target; the grant fires on the next spin.
    ticks: Math.min(base.ticks, target),
    target,
    isMeterEvent: target < TRAIL_METER_TARGET,
  }
}

/** All action functions (stable references). */
export function useTrailMeterActions() {
  return useTrailMeterStore(
    useShallow((s) => ({
      recordSpin: s.recordSpin,
      reset: s.reset,
    })),
  )
}
