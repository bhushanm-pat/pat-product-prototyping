/**
 * Style Series Store
 *
 * Per-brand state for the week-long, invitation-based playstyle series:
 * qualification, join/decline, live stage scoring, and the lazy settlement
 * engine that banks past stages and finalizes the week on activity.
 *
 * Settlement model (no server in the mock): any time the store is asked for
 * work (`settleIfNeeded`, `recordSpin`), past-boundary unsettled stages are
 * banked — placement computed against the deterministic bot field, prizes
 * credited immediately (GC via wallet, packs queued without auto-open),
 * results queued for the next-visit ceremony. The settlement cursor is
 * monotonic; the demo `dayOffsetMs` shifts the whole effective clock and can
 * never un-settle a banked stage.
 *
 * Compliance: free opt-in, play-only progress (HC-3); SC only via the
 * disclosed top ladder ranks (HC-4); honest clock — no isolated fake timers
 * (HC-8).
 *
 * @example
 * ```tsx
 * import { useStyleSeriesBrandView, useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
 * ```
 */

import { create, type StateCreator } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands'
import {
  getAbsoluteDay,
  getDeckForDay,
  isStyleSeriesSupported,
  SERIES_TROPHY_IMAGE,
  stagePointsForSpin,
} from '@/app/data/prototypes/styleSeries'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import type { StyleSeriesNotificationKind } from '@/app/types/inbox'
import { freshBrandState, getStyleSeriesNow, settleBrand, type SettlementOutcome } from './styleSeriesSettlement'
import type {
  StyleSeriesActions,
  StyleSeriesBrandState,
  StyleSeriesState,
  StyleSeriesStatus,
  StyleSeriesStore,
} from './styleSeriesStoreTypes'

export { getStyleSeriesNow } from './styleSeriesSettlement'
export type { StyleSeriesBrandState, StyleSeriesStatus } from './styleSeriesStoreTypes'

/** Adds an event-based inbox notification once (deduped by id). */
function pushSeriesNotification(
  id: string,
  kind: StyleSeriesNotificationKind,
  brandId: BrandId,
  weekKey: string,
  title: string,
  description: string,
  now: Date,
): void {
  const inbox = useInboxStore.getState()
  if (inbox.notifications.some((notification) => notification.id === id)) return
  inbox.addNotification({
    id,
    createdAt: now.toISOString(),
    status: 'unread',
    type: 'style_series',
    data: { brandId, weekKey, kind, title, description, image: SERIES_TROPHY_IMAGE },
  })
}

/** Emits invite/results/final inbox notifications for a state transition. */
function emitSeriesNotifications(
  brandId: BrandId,
  before: StyleSeriesBrandState | undefined,
  after: StyleSeriesBrandState,
  now: Date,
): void {
  const base = `style-series-${brandId}-${after.weekKey}`

  if (after.status === 'invited' && after.qualified && (before === undefined || before.weekKey !== after.weekKey)) {
    pushSeriesNotification(
      `${base}-invite`,
      'invite',
      brandId,
      after.weekKey,
      'You’re invited: Style Series',
      'Compete on rotating game styles this week — your best 3 days count. Free to join.',
      now,
    )
  }

  const beforeUnseen = before?.unseenStageResults.length ?? 0
  if (after.unseenStageResults.length > beforeUnseen) {
    const lastDay = after.unseenStageResults[after.unseenStageResults.length - 1] ?? 0
    pushSeriesNotification(
      `${base}-results-${String(lastDay)}`,
      'results',
      brandId,
      after.weekKey,
      'Stage results ready',
      'Your latest Style Series stage banked. See your finish and prizes.',
      now,
    )
  }

  if (after.unseenSeriesOutcome && before?.unseenSeriesOutcome !== true) {
    pushSeriesNotification(
      `${base}-final`,
      'series_final',
      brandId,
      after.weekKey,
      'Series final — see your finish',
      'The week is settled and your prizes are in.',
      now,
    )
  }
}

function applyCredits(outcome: SettlementOutcome): void {
  if (outcome.creditGC > 0) {
    useWalletStore.getState().addGC(outcome.creditGC)
  }
  if (outcome.creditSC > 0) {
    useWalletStore.getState().addSC(outcome.creditSC)
  }
  for (const pack of outcome.packs) {
    useCardPackStore.getState().addPack(pack)
  }
}

const INITIAL_STATE: StyleSeriesState = {
  brands: {},
  dayOffsetMs: 0,
  dialogOpen: false,
  dialogView: 'week',
  ceremonyOpen: false,
  stageGameCode: null,
}

type StoreSet = Parameters<StateCreator<StyleSeriesStore>>[0]
type StoreGet = Parameters<StateCreator<StyleSeriesStore>>[1]

/** Membership transitions: join/decline/rejoin/leave + mock qualification. */
function createMembershipActions(
  set: StoreSet,
  get: StoreGet,
): Pick<StyleSeriesActions, 'join' | 'decline' | 'rejoin' | 'leave' | 'setQualified'> {
  const setStatus = (brandId: BrandId, status: StyleSeriesStatus): void => {
    const state = get().brands[brandId]
    if (!state) return
    set((s) => ({ brands: { ...s.brands, [brandId]: { ...state, status } } }))
  }

  return {
    join: (brandId) => {
      get().settleIfNeeded(brandId)
      const state = get().brands[brandId]
      if (state?.qualified && state.status !== 'joined') setStatus(brandId, 'joined')
    },
    decline: (brandId) => {
      get().settleIfNeeded(brandId)
      if (get().brands[brandId]?.status === 'invited') setStatus(brandId, 'declined')
    },
    rejoin: (brandId) => {
      get().settleIfNeeded(brandId)
      const state = get().brands[brandId]
      if (state?.qualified && state.status === 'declined') setStatus(brandId, 'joined')
    },
    leave: (brandId) => {
      if (get().brands[brandId]?.status === 'joined') setStatus(brandId, 'declined')
    },
    setQualified: (brandId, qualified) => {
      const { brands, dayOffsetMs } = get()
      const state = brands[brandId] ?? freshBrandState(getStyleSeriesNow(dayOffsetMs), qualified)
      set((s) => ({ brands: { ...s.brands, [brandId]: { ...state, qualified } } }))
    },
  }
}

/** Overlay/UI actions: dialog, ceremony, stage game context, demo clock. */
function createOverlayActions(
  set: StoreSet,
  get: StoreGet,
): Pick<
  StyleSeriesActions,
  'openDialog' | 'closeDialog' | 'openCeremony' | 'closeCeremony' | 'setStageGame' | 'setDayOffset'
> {
  return {
    openDialog: (view = 'week') => {
      set({ dialogOpen: true, dialogView: view })
    },
    closeDialog: () => {
      set({ dialogOpen: false, dialogView: 'week' })
    },
    openCeremony: () => {
      set({ ceremonyOpen: true })
    },
    closeCeremony: (brandId) => {
      const state = get().brands[brandId]
      set({ ceremonyOpen: false })
      if (!state) return

      if (state.unseenSeriesOutcome) {
        // Final ceremony seen: roll into the fresh week (clock already moved).
        const now = getStyleSeriesNow(get().dayOffsetMs)
        const fresh = freshBrandState(now, state.qualified)
        set((s) => ({ brands: { ...s.brands, [brandId]: fresh } }))
        emitSeriesNotifications(brandId, state, fresh, now)
        return
      }

      if (state.unseenStageResults.length > 0) {
        set((s) => ({ brands: { ...s.brands, [brandId]: { ...state, unseenStageResults: [] } } }))
      }
    },
    setStageGame: (gameCode) => {
      set({ stageGameCode: gameCode })
    },
    setDayOffset: (ms) => {
      set({ dayOffsetMs: ms })
    },
  }
}

/**
 * Provides the Style Series store for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useStyleSeriesStore = create<StyleSeriesStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      ...createMembershipActions(set, get),
      ...createOverlayActions(set, get),

      recordSpin: (brandId, totalBet, winAmount) => {
        if (!isStyleSeriesSupported(brandId)) return
        if (!Number.isFinite(totalBet) || !Number.isFinite(winAmount) || totalBet < 0 || winAmount < 0) return
        get().settleIfNeeded(brandId)

        const { brands, stageGameCode, dayOffsetMs } = get()
        const state = brands[brandId]
        if (!state || state.status !== 'joined' || stageGameCode === null) return

        const now = getStyleSeriesNow(dayOffsetMs)
        const deck = getDeckForDay(brandId, getAbsoluteDay(now))
        if (!deck || !deck.games.some((game) => game.code === stageGameCode)) return

        const points = stagePointsForSpin(totalBet, winAmount)
        if (points <= 0) return

        set((s) => ({
          brands: {
            ...s.brands,
            [brandId]: { ...state, todayPoints: state.todayPoints + points },
          },
        }))
      },

      settleIfNeeded: (brandId) => {
        if (!isStyleSeriesSupported(brandId)) return
        const { brands, dayOffsetMs } = get()
        const now = getStyleSeriesNow(dayOffsetMs)
        const existing = brands[brandId] ?? freshBrandState(now, true)

        const outcome = settleBrand(brandId, existing, now)
        applyCredits(outcome)

        if (outcome.state !== existing || brands[brandId] === undefined) {
          set((s) => ({ brands: { ...s.brands, [brandId]: outcome.state } }))
        }
        emitSeriesNotifications(brandId, brands[brandId], outcome.state, now)

        // Series Frames: record durable career facts before any week roll can
        // wipe the weekly state (cosmetics store merges monotonically).
        useCosmeticsStore.getState().noteSeriesFacts(brandId, {
          bankedResult: outcome.state.results.some((result) => result.points > 0) || undefined,
          bestRank: outcome.state.seriesOutcome?.rank,
        })
      },

      reset: () => {
        set({ ...INITIAL_STATE, brands: {} })
      },
    }),
    {
      name: 'style-series-state',
      version: 1,
      partialize: (state) => ({ brands: state.brands, dayOffsetMs: state.dayOffsetMs }),
    },
  ),
)

/** Hook: per-brand series state (undefined until first settle). */
export function useStyleSeriesBrandState(brandId: BrandId): StyleSeriesBrandState | undefined {
  return useStyleSeriesStore((state) => state.brands[brandId])
}

/** Hook: dialog/ceremony visibility plus the active view. */
export function useStyleSeriesUI() {
  return useStyleSeriesStore(
    useShallow((state) => ({
      dialogOpen: state.dialogOpen,
      dialogView: state.dialogView,
      ceremonyOpen: state.ceremonyOpen,
      dayOffsetMs: state.dayOffsetMs,
    })),
  )
}

/** Hook: stable action set. */
export function useStyleSeriesActions() {
  return useStyleSeriesStore(
    useShallow((state) => ({
      join: state.join,
      decline: state.decline,
      rejoin: state.rejoin,
      leave: state.leave,
      setStageGame: state.setStageGame,
      recordSpin: state.recordSpin,
      settleIfNeeded: state.settleIfNeeded,
      openDialog: state.openDialog,
      closeDialog: state.closeDialog,
      openCeremony: state.openCeremony,
      closeCeremony: state.closeCeremony,
      setDayOffset: state.setDayOffset,
      setQualified: state.setQualified,
      reset: state.reset,
    })),
  )
}
