import { FORGE_TARGET, dayGap, dayKey } from '@/app/data/prototypes/streakShield'

export interface StreakShieldLastGrant {
  type: 'GC' | 'SC' | 'FS'
  amount: number
  position: number
  at: number
}

export interface StreakShieldState {
  /** Durable streak position (host currentStreak mirrors this). */
  streakPosition: number
  /** Day key of the last observed claim, null until first observed claim. */
  lastClaimDayKey: string | null
  /** Honest demo clock offset added to Date.now(). */
  dayOffsetMs: number
  /** Observed consecutive claims toward the next shield (0..FORGE_TARGET). */
  forgeProgress: number
  /** A forged shield is armed and will absorb exactly one missed day. */
  shieldArmed: boolean
  /** Day position preserved by a save; cleared by the next claim. */
  savePending: number | null
  /** One-time "Streak reset." prefix after a break; cleared on claim/close. */
  resetPrefix: boolean
  /** Day-7 claimed: the week is complete; next day starts a fresh week. */
  weekComplete: boolean
  /** Host seed adopted (fresh-player rule: seeded history forges nothing). */
  adopted: boolean
  /** Transient: the most recent grant, rendered as the 4s confirm line. */
  lastGrant: StreakShieldLastGrant | null
}

export interface StreakShieldHostSync {
  position: number
  claimedToday: boolean
}

export interface StreakShieldNotificationRequest {
  kind: 'save'
  day: number
}

export interface StreakShieldReconcileDecision {
  statePatch: Partial<StreakShieldState> | null
  hostSync: StreakShieldHostSync | null
  notification: StreakShieldNotificationRequest | null
  syncHostBeforePatch?: boolean
}

export interface StreakShieldClaimDecision {
  statePatch: Partial<StreakShieldState>
  forged: boolean
}

export type PersistedStreakShieldState = Pick<
  StreakShieldState,
  | 'streakPosition'
  | 'lastClaimDayKey'
  | 'dayOffsetMs'
  | 'forgeProgress'
  | 'shieldArmed'
  | 'savePending'
  | 'resetPrefix'
  | 'weekComplete'
  | 'adopted'
>

/** Initial durable and transient state for the Streak Shield brain store. */
export const initialStreakShieldState: StreakShieldState = {
  streakPosition: 1,
  lastClaimDayKey: null,
  dayOffsetMs: 0,
  forgeProgress: 0,
  shieldArmed: false,
  savePending: null,
  resetPrefix: false,
  weekComplete: false,
  adopted: false,
  lastGrant: null,
}

/**
 * Returns the local-calendar day key for a timestamp plus demo clock offset.
 *
 * @param nowMs - Epoch milliseconds read by the caller.
 * @param dayOffsetMs - Honest demo clock offset.
 * @returns Local day key used by streak reconciliation.
 */
export function getStreakShieldTodayKey(nowMs: number, dayOffsetMs: number): string {
  return dayKey(nowMs + dayOffsetMs)
}

/**
 * Picks the durable fields persisted by the Streak Shield store.
 *
 * @param state - Full store state.
 * @returns Persisted subset, excluding transient grant confirmation data.
 */
export function pickPersistedStreakShieldState(state: StreakShieldState): PersistedStreakShieldState {
  return {
    streakPosition: state.streakPosition,
    lastClaimDayKey: state.lastClaimDayKey,
    dayOffsetMs: state.dayOffsetMs,
    forgeProgress: state.forgeProgress,
    shieldArmed: state.shieldArmed,
    savePending: state.savePending,
    resetPrefix: state.resetPrefix,
    weekComplete: state.weekComplete,
    adopted: state.adopted,
  }
}

/**
 * Resolves the day after a completed week without mutating stores.
 *
 * @param gap - Calendar gap from last claim day to today.
 * @returns Host sync and state patch for the completed-week state.
 */
export function resolveCompletedWeekReconcile(gap: number): StreakShieldReconcileDecision {
  const hostSync = { position: 1, claimedToday: gap <= 0 }

  if (gap <= 0) {
    return { statePatch: {}, hostSync, notification: null, syncHostBeforePatch: true }
  }

  if (gap === 1) {
    return {
      statePatch: { streakPosition: 1, weekComplete: false },
      hostSync,
      notification: null,
      syncHostBeforePatch: true,
    }
  }

  return {
    statePatch: { streakPosition: 1, weekComplete: false, forgeProgress: 0, lastClaimDayKey: null },
    hostSync,
    notification: null,
    syncHostBeforePatch: true,
  }
}

/**
 * Resolves the idempotent daily reconcile state transition.
 *
 * @param state - Current durable brain state.
 * @param today - Already-offset local day key read by the store.
 * @returns State patch, host sync request, and optional notification request.
 */
export function resolveStreakShieldReconcile(state: StreakShieldState, today: string): StreakShieldReconcileDecision {
  if (!state.adopted) return { statePatch: null, hostSync: null, notification: null }

  if (state.lastClaimDayKey === null) {
    return {
      statePatch: null,
      hostSync: { position: state.streakPosition, claimedToday: false },
      notification: null,
    }
  }

  const gap = dayGap(state.lastClaimDayKey, today)

  if (state.weekComplete) {
    return resolveCompletedWeekReconcile(gap)
  }

  if (gap <= 0) {
    return {
      statePatch: null,
      hostSync: { position: state.streakPosition, claimedToday: true },
      notification: null,
    }
  }

  if (gap === 1) {
    return {
      statePatch: null,
      hostSync: { position: state.streakPosition, claimedToday: false },
      notification: null,
    }
  }

  if (gap === 2 && state.shieldArmed) {
    return {
      statePatch: { shieldArmed: false, savePending: state.streakPosition },
      hostSync: { position: state.streakPosition, claimedToday: false },
      notification: { kind: 'save', day: state.streakPosition },
    }
  }

  if (gap === 2 && state.savePending !== null) {
    return {
      statePatch: null,
      hostSync: { position: state.streakPosition, claimedToday: false },
      notification: null,
    }
  }

  return {
    statePatch: {
      streakPosition: 1,
      forgeProgress: 0,
      shieldArmed: false,
      savePending: null,
      resetPrefix: true,
      lastClaimDayKey: null,
    },
    hostSync: { position: 1, claimedToday: false },
    notification: null,
  }
}

/**
 * Resolves the state patch for an observed daily claim.
 *
 * @param state - Current durable brain state before claim recording.
 * @param today - Already-offset local day key read by the store.
 * @param hostPosition - Host streak position after its claim increment.
 * @returns State patch and whether this claim forged a shield.
 */
export function resolveStreakShieldClaimPatch(
  state: StreakShieldState,
  today: string,
  hostPosition: number,
): StreakShieldClaimDecision {
  const nextProgress = state.shieldArmed ? state.forgeProgress : state.forgeProgress + 1
  const forged = !state.shieldArmed && nextProgress >= FORGE_TARGET
  const completedWeek = state.streakPosition === 7

  return {
    statePatch: {
      streakPosition: hostPosition,
      lastClaimDayKey: today,
      forgeProgress: forged ? 0 : nextProgress,
      shieldArmed: state.shieldArmed || forged,
      savePending: null,
      resetPrefix: false,
      weekComplete: completedWeek,
    },
    forged,
  }
}
