import { getLevelByXP, MAX_LEVEL_RANK, MIN_LEVEL_RANK } from '@/app/data/loyaltyLevels'
import { useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import type { LoyaltySnapshot } from '@/demo-ui/types/scenario'

import { isNonNegativeFiniteNumber, isRecord } from './scenarioSnapshotGuards'

function isValidLevelRank(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= MIN_LEVEL_RANK && value <= MAX_LEVEL_RANK
}

function normalizeXp(value: unknown): number {
  return isNonNegativeFiniteNumber(value) ? value : 0
}

function normalizePreviousLevelRank(value: unknown, xp: number): number {
  return isValidLevelRank(value) ? value : getLevelByXP(xp).rank
}

function createDefaultLoyaltySnapshot(): LoyaltySnapshot {
  return {
    isLevelingUp: false,
    previousLevelRank: MIN_LEVEL_RANK,
    xp: 0,
  }
}

/** Extracts current Loyalty simulator state for reusable scenario setups. */
export function extractLoyaltySnapshot(): LoyaltySnapshot {
  const state = useLoyaltyStore.getState()

  return {
    isLevelingUp: state.isLevelingUp,
    previousLevelRank: state.previousLevelRank,
    xp: state.xp,
  }
}

/** Normalizes imported or legacy Loyalty simulator state. */
export function normalizeLoyaltySnapshot(snapshot: unknown): LoyaltySnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) return createDefaultLoyaltySnapshot()

  const xp = normalizeXp(snapshot.xp)
  return {
    isLevelingUp: snapshot.isLevelingUp === true,
    previousLevelRank: normalizePreviousLevelRank(snapshot.previousLevelRank, xp),
    xp,
  }
}

/** Restores Loyalty simulator state into the app store without preserving stale timer ids. */
export function restoreLoyaltySnapshot(snapshot: LoyaltySnapshot): void {
  const currentState = useLoyaltyStore.getState()
  if (currentState._levelUpTimeoutId !== null) clearTimeout(currentState._levelUpTimeoutId)

  useLoyaltyStore.setState({
    _levelUpTimeoutId: null,
    isLevelingUp: false,
    previousLevelRank: snapshot.previousLevelRank,
    xp: snapshot.xp,
  })

  if (snapshot.isLevelingUp) {
    useLoyaltyStore.getState().triggerLevelUpAnimation()
  }
}

/** Returns true when an imported Loyalty simulator snapshot is well-formed. */
export function isValidLoyaltySnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false

  return (
    isNonNegativeFiniteNumber(snapshot.xp) &&
    typeof snapshot.isLevelingUp === 'boolean' &&
    isValidLevelRank(snapshot.previousLevelRank)
  )
}
