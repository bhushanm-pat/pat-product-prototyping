/**
 * Streak Shield store — the daily-bonus "date brain"
 *
 * The host `useDailyBonusStore` is dateless and unpersisted: it never
 * detects a missed day and resets on reload. This prototype store owns the
 * durable streak record (position, last claim day, shield state, honest
 * demo clock) and reconciles the host through its public API so the host
 * remains the display source of truth. The shield itself: three observed
 * consecutive claims forge it; exactly one missed day consumes it instead
 * of the streak; longer gaps break the streak as normal.
 *
 * Brand gating: the brain only runs while the gate hook is mounted for a
 * supported brand — playfame/b2 keep today's host behavior untouched.
 */

import { useEffect } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands/_types'
import {
  DAY_MS,
  type DailyGrant,
  isStreakShieldSupported,
  resolveDailyGrants,
} from '@/app/data/prototypes/streakShield'
import {
  getStreakShieldTodayKey,
  initialStreakShieldState,
  pickPersistedStreakShieldState,
  resolveStreakShieldClaimPatch,
  resolveStreakShieldReconcile,
} from '@/app/stores/features/prototypes/streakShieldStoreModel'
import type { StreakShieldState } from '@/app/stores/features/prototypes/streakShieldStoreModel'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

interface StreakShieldActions {
  /** Adopt the host's seeded streak position once. */
  adoptHostSeed: () => void
  /** Idempotent day reconcile: detect misses, consume/break, rehydrate host. */
  reconcile: () => void
  /** Record an observed claim (called by performDailyClaim only). */
  noteClaim: () => void
  /** Demo: advance the honest clock one day and reconcile. */
  advanceDay: () => void
  /** Clear the one-time reset prefix (dialog close). */
  clearResetPrefix: () => void
  /** Reset store to initial state. */
  reset: () => void
}

type StreakShieldStore = StreakShieldState & StreakShieldActions

/* -----------------------------------------------------------------------------
 * Helpers
 * -------------------------------------------------------------------------- */

function todayKey(dayOffsetMs: number): string {
  return getStreakShieldTodayKey(Date.now(), dayOffsetMs)
}

function emitShieldNotification(kind: 'forge' | 'save', day?: number): void {
  const inbox = useInboxStore.getState()
  const id = `streak-shield-${kind}-${todayKey(useStreakShieldStore.getState().dayOffsetMs)}`
  if (inbox.notifications.some((notification) => notification.id === id)) return
  inbox.addNotification({
    id,
    createdAt: new Date().toISOString(),
    status: 'unread',
    type: 'streak_shield',
    data:
      kind === 'forge'
        ? {
            kind,
            title: 'Shield forged',
            description: 'Three days in a row — your streak is now covered for one missed day.',
          }
        : {
            kind,
            day,
            title: 'Your shield held the line',
            description: `Your streak is safe at day ${String(day ?? 1)}.`,
          },
  })
}

/**
 * Rehydrate the dateless host store from the durable brain record.
 *
 * Position restore has no host API; this is the documented single
 * exception where the brain writes host state directly (the host file
 * itself stays untouched — it is a production mirror).
 */
function syncHost(position: number, claimedToday: boolean): void {
  useDailyBonusStore.setState({
    currentStreak: position,
    hasClaimed: claimedToday,
    canClaim: !claimedToday,
  })
}

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the Streak Shield date-brain store for the mock runtime.
 *
 * @returns Store selector or action API consumed by the shield UI and hooks.
 */
export const useStreakShieldStore = create<StreakShieldStore>()(
  persist(
    (set, get) => ({
      ...initialStreakShieldState,

      adoptHostSeed: () => {
        if (get().adopted) return
        const host = useDailyBonusStore.getState()
        set({ streakPosition: host.currentStreak, adopted: true })
      },

      reconcile: () => {
        const state = get()
        const today = todayKey(state.dayOffsetMs)
        const decision = resolveStreakShieldReconcile(state, today)

        if (decision.hostSync && decision.syncHostBeforePatch) {
          syncHost(decision.hostSync.position, decision.hostSync.claimedToday)
        }

        if (decision.statePatch !== null) {
          set(decision.statePatch)
        }

        if (decision.hostSync && !decision.syncHostBeforePatch) {
          syncHost(decision.hostSync.position, decision.hostSync.claimedToday)
        }

        if (decision.notification) {
          emitShieldNotification(decision.notification.kind, decision.notification.day)
        }
      },

      noteClaim: () => {
        const state = get()
        const today = todayKey(state.dayOffsetMs)
        const hostPosition = useDailyBonusStore.getState().currentStreak
        const claim = resolveStreakShieldClaimPatch(state, today, hostPosition)

        // Host claimBonus already incremented (capped at 7); mirror it.
        set(claim.statePatch)
        if (claim.forged) emitShieldNotification('forge')
      },

      advanceDay: () => {
        set((state) => ({ dayOffsetMs: state.dayOffsetMs + DAY_MS }))
        useStreakShieldStore.getState().reconcile()
      },

      clearResetPrefix: () => {
        set({ resetPrefix: false })
      },

      reset: () => {
        set({ ...initialStreakShieldState })
      },
    }),
    {
      name: 'streak-shield-state',
      version: 1,
      partialize: (state) => pickPersistedStreakShieldState(state),
    },
  ),
)

/* -----------------------------------------------------------------------------
 * Composed claim routine — the single claim path (dialog AND demo lab)
 * -------------------------------------------------------------------------- */

/** Credits a single daily grant to the wallet (or arms a Free Spins offer). */
function applyGrant(grant: DailyGrant): void {
  const wallet = useWalletStore.getState()
  if (grant.type === 'GC') {
    wallet.addGC(grant.amount)
  } else if (grant.type === 'SC') {
    wallet.addSC(grant.amount)
  } else {
    useFreeSpinsStore.getState().grantSpins(`fs-daily-${String(Date.now())}`, grant.amount)
  }
}

/**
 * Performs a daily bonus claim: wallet/FS grant(s), host claim, brain record.
 *
 * Grants are read from the brand-aware table at the host position BEFORE
 * `claimBonus` increments it (MegaBonanza and Jackpota pay brand-owned
 * tables; other brands keep a single shared grant). A Free Spins grant
 * replaces any pending free-spins offer (single mock offer slot — a fresh
 * daily grant supersedes a stale one).
 *
 * @param brandId - Active brand; brain recording is skipped off-target so
 * playfame/b2 keep host-only behavior (grants still apply — façade repair).
 */
export function performDailyClaim(brandId: BrandId): void {
  const host = useDailyBonusStore.getState()
  if (!host.canClaim || host.hasClaimed) return

  const position = host.currentStreak
  // Brand-aware: daily-login brands can pay multiple grants; shared-dialog
  // brands keep the single-grant table. The first grant is the headline line.
  const grants = resolveDailyGrants(brandId, position)
  grants.forEach(applyGrant)

  host.claimBonus()
  if (isStreakShieldSupported(brandId)) {
    useStreakShieldStore.getState().noteClaim()
    const [primary] = grants
    if (primary) {
      useStreakShieldStore.setState({
        lastGrant: { type: primary.type, amount: primary.amount, position, at: Date.now() },
      })
    }
  }
}

/* -----------------------------------------------------------------------------
 * Gate hook — mounts the brain for supported brands
 * -------------------------------------------------------------------------- */

/**
 * Runs the date brain while a supported brand is active: adopts the host
 * seed, reconciles on mount/brand change, and holds a host subscription
 * that defeats the day-7 rollover's same-day `canClaim` re-arm.
 *
 * @param brandId - Active brand id; no-ops entirely off-target.
 */
export function useStreakShieldGate(brandId: BrandId): void {
  useEffect(() => {
    if (!isStreakShieldSupported(brandId)) return

    const brain = useStreakShieldStore.getState()
    brain.adoptHostSeed()
    brain.reconcile()

    const unsubscribe = useDailyBonusStore.subscribe((host) => {
      const current = useStreakShieldStore.getState()
      const claimedToday = current.lastClaimDayKey === todayKey(current.dayOffsetMs)
      if (host.canClaim && claimedToday) {
        // Day-7 rollover setTimeout re-armed the host same-day; re-assert.
        useDailyBonusStore.getState().setCanClaim(false)
      }
    })
    return unsubscribe
  }, [brandId])
}

/* -----------------------------------------------------------------------------
 * Selectors with useShallow
 * -------------------------------------------------------------------------- */

/**
 * Hook: shield strip view state (re-renders on change).
 */
export function useStreakShieldData() {
  return useStreakShieldStore(
    useShallow((state) => ({
      streakPosition: state.streakPosition,
      forgeProgress: state.forgeProgress,
      shieldArmed: state.shieldArmed,
      savePending: state.savePending,
      resetPrefix: state.resetPrefix,
      weekComplete: state.weekComplete,
      dayOffsetMs: state.dayOffsetMs,
      lastGrant: state.lastGrant,
    })),
  )
}

/**
 * Hook: shield actions (never re-renders).
 */
export function useStreakShieldActions() {
  return useStreakShieldStore(
    useShallow((state) => ({
      reconcile: state.reconcile,
      advanceDay: state.advanceDay,
      clearResetPrefix: state.clearResetPrefix,
      reset: state.reset,
    })),
  )
}
