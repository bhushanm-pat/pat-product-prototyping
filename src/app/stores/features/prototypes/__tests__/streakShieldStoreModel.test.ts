import { describe, expect, it } from 'vitest'
import { DAY_MS } from '@/app/data/prototypes/streakShield'
import {
  getStreakShieldTodayKey,
  initialStreakShieldState,
  pickPersistedStreakShieldState,
  resolveCompletedWeekReconcile,
  resolveStreakShieldClaimPatch,
  resolveStreakShieldReconcile,
  type StreakShieldState,
} from '@/app/stores/features/prototypes/streakShieldStoreModel'

function adoptedState(patch: Partial<StreakShieldState> = {}): StreakShieldState {
  return {
    ...initialStreakShieldState,
    adopted: true,
    streakPosition: 4,
    lastClaimDayKey: '2026-06-06',
    ...patch,
  }
}

describe('streakShieldStoreModel', () => {
  it('builds today keys from a timestamp plus the demo day offset', () => {
    const lateDay = new Date('2026-06-06T23:30:00').getTime()
    const earlyDay = new Date('2026-06-07T00:30:00').getTime()

    expect(getStreakShieldTodayKey(lateDay, DAY_MS)).toBe('2026-06-07')
    expect(getStreakShieldTodayKey(earlyDay, -DAY_MS)).toBe('2026-06-06')
  })

  it('resolves completed-week same-day, next-day, and long-gap reconciliation', () => {
    expect(resolveCompletedWeekReconcile(0)).toEqual({
      statePatch: {},
      hostSync: { position: 1, claimedToday: true },
      notification: null,
      syncHostBeforePatch: true,
    })
    expect(resolveCompletedWeekReconcile(1)).toEqual({
      statePatch: { streakPosition: 1, weekComplete: false },
      hostSync: { position: 1, claimedToday: false },
      notification: null,
      syncHostBeforePatch: true,
    })
    expect(resolveCompletedWeekReconcile(3)).toEqual({
      statePatch: { streakPosition: 1, weekComplete: false, forgeProgress: 0, lastClaimDayKey: null },
      hostSync: { position: 1, claimedToday: false },
      notification: null,
      syncHostBeforePatch: true,
    })
  })

  it('keeps an armed shield through a completed-week long gap', () => {
    const state = adoptedState({ weekComplete: true, shieldArmed: true, forgeProgress: 2 })
    const decision = resolveStreakShieldReconcile(state, '2026-06-09')
    const applied = { ...state, ...(decision.statePatch ?? {}) }

    expect(applied).toMatchObject({
      streakPosition: 1,
      weekComplete: false,
      forgeProgress: 0,
      lastClaimDayKey: null,
      shieldArmed: true,
      resetPrefix: false,
    })
  })

  it('consumes an armed shield for exactly one missed day and is idempotent after saving', () => {
    const saved = resolveStreakShieldReconcile(adoptedState({ streakPosition: 5, shieldArmed: true }), '2026-06-08')

    expect(saved).toEqual({
      statePatch: { shieldArmed: false, savePending: 5 },
      hostSync: { position: 5, claimedToday: false },
      notification: { kind: 'save', day: 5 },
    })

    const rerun = resolveStreakShieldReconcile(
      adoptedState({ streakPosition: 5, shieldArmed: false, savePending: 5 }),
      '2026-06-08',
    )

    expect(rerun).toEqual({
      statePatch: null,
      hostSync: { position: 5, claimedToday: false },
      notification: null,
    })
  })

  it('breaks an unarmed streak after one missed day', () => {
    const decision = resolveStreakShieldReconcile(adoptedState({ shieldArmed: false }), '2026-06-08')

    expect(decision).toEqual({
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
    })
  })

  it('breaks a long-gap streak even when a shield was armed', () => {
    const decision = resolveStreakShieldReconcile(adoptedState({ shieldArmed: true }), '2026-06-09')

    expect(decision.statePatch).toMatchObject({
      streakPosition: 1,
      forgeProgress: 0,
      shieldArmed: false,
      savePending: null,
      resetPrefix: true,
      lastClaimDayKey: null,
    })
  })

  it('forges a shield in the claim patch after the third observed claim', () => {
    const decision = resolveStreakShieldClaimPatch(
      adoptedState({ forgeProgress: 2, shieldArmed: false, savePending: 4, resetPrefix: true }),
      '2026-06-07',
      5,
    )

    expect(decision).toEqual({
      forged: true,
      statePatch: {
        streakPosition: 5,
        lastClaimDayKey: '2026-06-07',
        forgeProgress: 0,
        shieldArmed: true,
        savePending: null,
        resetPrefix: false,
        weekComplete: false,
      },
    })
  })

  it('persists only durable streak fields', () => {
    const persisted = pickPersistedStreakShieldState(
      adoptedState({
        dayOffsetMs: DAY_MS,
        lastGrant: { type: 'GC', amount: 10_000, position: 4, at: 1_780_000_000_000 },
      }),
    )

    expect(persisted).toEqual({
      streakPosition: 4,
      lastClaimDayKey: '2026-06-06',
      dayOffsetMs: DAY_MS,
      forgeProgress: 0,
      shieldArmed: false,
      savePending: null,
      resetPrefix: false,
      weekComplete: false,
      adopted: true,
    })
  })
})
