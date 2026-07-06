import type { CreateRegistryStoreOptions } from '@/app/simulator-shared'
import type { ActiveRandomReward, ClaimResult, PrizeConfig, RandomRewardConfig, RngFunction } from '../types'
import { coalesce, must } from '@/shared/utils/guards'

export interface RandomRewardExtendedState {
  /** Currently selected reward ID for dialog display */
  selectedRewardId: string | null
  /** Whether claim animation is in progress */
  isClaimingInProgress: boolean
}

export interface RandomRewardExtendedActions {
  /** Claim a random reward by ID */
  claim: (rewardId: string, rng?: RngFunction) => ClaimResult
  /** Select a reward for dialog display */
  selectReward: (rewardId: string) => void
  /** Clear the selected reward (close dialog) */
  clearSelection: () => void
  /** Force set the won prize index (debug) */
  debug_setWonPrize: (rewardId: string, prizeIndex: number) => void
  /** Start spinning animation (debug) */
  debug_startSpinning: () => void
  /** Stop spinning animation (debug) */
  debug_stopSpinning: () => void
  /** Claim with simulated spin animation (for testing dialog flow) */
  claimWithSimulation: (rewardId: string, spinDurationMs?: number, rng?: RngFunction) => Promise<ClaimResult>
  /** Preset prize and claim in one action (for testing specific outcomes) */
  debug_presetAndClaim: (rewardId: string, prizeIndex: number) => ClaimResult
}

type RandomRewardRegistryOptions = CreateRegistryStoreOptions<
  RandomRewardConfig,
  ActiveRandomReward,
  RandomRewardExtendedState,
  RandomRewardExtendedActions
>
type RandomRewardSet = Parameters<NonNullable<RandomRewardRegistryOptions['createExtendedActions']>>[0]
type RandomRewardGet = Parameters<NonNullable<RandomRewardRegistryOptions['createExtendedActions']>>[1]
type RandomRewardHelpers = Parameters<NonNullable<RandomRewardRegistryOptions['createExtendedActions']>>[2]

let claimSimulationSequence = 0

function startClaimSimulationRun(): number {
  claimSimulationSequence += 1
  return claimSimulationSequence
}

function invalidateClaimSimulationRun(): void {
  claimSimulationSequence += 1
}

function clearClaimingIfCurrentRun(set: RandomRewardSet, runId: number): void {
  if (claimSimulationSequence === runId) {
    set({ isClaimingInProgress: false })
  }
}

/**
 * Creates random-reward-specific registry actions.
 *
 * @returns Extended actions for claims, selection, animation, and debug controls.
 */
export function createRandomRewardExtendedActions(
  set: RandomRewardSet,
  get: RandomRewardGet,
  helpers: RandomRewardHelpers,
): RandomRewardExtendedActions {
  return {
    claim: createClaimAction(set, helpers),
    selectReward: createSelectRewardAction(set, get, helpers),
    clearSelection: () => {
      invalidateClaimSimulationRun()
      set({ selectedRewardId: null, isClaimingInProgress: false })
    },
    debug_setWonPrize: createDebugSetWonPrizeAction(set),
    debug_startSpinning: () => {
      set({ isClaimingInProgress: true })
    },
    debug_stopSpinning: () => {
      set({ isClaimingInProgress: false })
    },
    claimWithSimulation: createClaimWithSimulationAction(set, helpers),
    debug_presetAndClaim: createPresetAndClaimAction(set, helpers),
  }
}

function createClaimAction(set: RandomRewardSet, helpers: RandomRewardHelpers): RandomRewardExtendedActions['claim'] {
  return (rewardId, rng = Math.random) => {
    const reward = helpers.getItems().get(rewardId)
    if (!reward) return { success: false, reason: 'not_found' }

    const nowMs = Date.now()
    const rejection = getClaimRejection(reward, nowMs)
    if (rejection) {
      if (rejection.reason === 'expired') expireReward(set, rewardId)
      return rejection
    }

    invalidateClaimSimulationRun()
    const wonPrizeIndex = selectRandomPrize(reward.config.prizes, rng)
    const wonPrize = reward.prizes[wonPrizeIndex]
    set({ isClaimingInProgress: true })
    commitClaim(set, rewardId, wonPrize, wonPrizeIndex, false)
    return { success: true, wonPrize }
  }
}

function createClaimWithSimulationAction(
  set: RandomRewardSet,
  helpers: RandomRewardHelpers,
): RandomRewardExtendedActions['claimWithSimulation'] {
  return async (rewardId, spinDurationMs, rng = Math.random) => {
    const reward = helpers.getItems().get(rewardId)
    if (!reward) return { success: false, reason: 'not_found' }

    const startedAtMs = Date.now()
    const rejection = getClaimRejection(reward, startedAtMs)
    if (rejection) {
      if (rejection.reason === 'expired') expireReward(set, rewardId)
      return rejection
    }

    const duration = coalesce(coalesce(spinDurationMs, reward.config.spinDurationMs), 3000)
    const runId = startClaimSimulationRun()
    set({ isClaimingInProgress: true })
    await new Promise((resolve) => setTimeout(resolve, duration))

    const currentReward = helpers.getItems().get(rewardId)
    const completedAtMs = Date.now()
    const postSpinRejection = getClaimRejection(currentReward, completedAtMs)
    if (postSpinRejection) {
      if (postSpinRejection.reason === 'expired') expireReward(set, rewardId)
      clearClaimingIfCurrentRun(set, runId)
      return postSpinRejection
    }

    if (claimSimulationSequence !== runId || currentReward !== reward) {
      clearClaimingIfCurrentRun(set, runId)
      return { success: false }
    }

    const wonPrizeIndex = selectRandomPrize(currentReward.config.prizes, rng)
    const wonPrize = currentReward.prizes[wonPrizeIndex]
    commitClaim(set, rewardId, wonPrize, wonPrizeIndex, false)
    return { success: true, wonPrize }
  }
}

function getClaimRejection(reward: ActiveRandomReward | undefined, nowMs = Date.now()): ClaimResult | null {
  if (!reward) return { success: false, reason: 'not_found' }
  if (reward.status === 'claimed') return { success: false, reason: 'already_claimed' }
  return nowMs > reward.expiresAt ? { success: false, reason: 'expired' } : null
}

function expireReward(set: RandomRewardSet, rewardId: string): void {
  set((state) => {
    const newItems = new Map(state.items)
    const current = must(newItems.get(rewardId))
    newItems.set(rewardId, { ...current, status: 'expired' })
    return { items: newItems }
  })
}

function commitClaim(
  set: RandomRewardSet,
  rewardId: string,
  wonPrize: ActiveRandomReward['wonPrize'],
  wonPrizeIndex: number,
  isClaimingInProgress: boolean,
): void {
  set((state) => {
    const newItems = new Map(state.items)
    const current = must(newItems.get(rewardId))
    newItems.set(rewardId, { ...current, status: 'claimed', wonPrize, wonPrizeIndex })
    return { items: newItems, isClaimingInProgress }
  })
}

function createSelectRewardAction(
  set: RandomRewardSet,
  get: RandomRewardGet,
  helpers: RandomRewardHelpers,
): RandomRewardExtendedActions['selectReward'] {
  return (rewardId) => {
    const reward = helpers.getItems().get(rewardId)
    if (reward) {
      const { selectedRewardId } = get()
      if (selectedRewardId !== rewardId) {
        invalidateClaimSimulationRun()
        set({ selectedRewardId: rewardId, isClaimingInProgress: false })
        return
      }

      set({ selectedRewardId: rewardId })
    }
  }
}

function createDebugSetWonPrizeAction(set: RandomRewardSet): RandomRewardExtendedActions['debug_setWonPrize'] {
  return (rewardId, prizeIndex) => {
    set((state) => {
      const newItems = new Map(state.items)
      const reward = newItems.get(rewardId)
      if (reward && prizeIndex >= 0 && prizeIndex < reward.prizes.length) {
        newItems.set(rewardId, {
          ...reward,
          status: 'claimed',
          wonPrize: reward.prizes[prizeIndex],
          wonPrizeIndex: prizeIndex,
        })
      }
      return { items: newItems }
    })
  }
}

function createPresetAndClaimAction(
  set: RandomRewardSet,
  helpers: RandomRewardHelpers,
): RandomRewardExtendedActions['debug_presetAndClaim'] {
  return (rewardId, prizeIndex) => {
    const reward = helpers.getItems().get(rewardId)
    if (!reward) return { success: false, reason: 'not_found' }

    const nowMs = Date.now()
    const rejection = getPresetClaimRejection(reward, prizeIndex, nowMs)
    if (rejection) return rejection

    invalidateClaimSimulationRun()
    const wonPrize = reward.prizes[prizeIndex]
    commitClaim(set, rewardId, wonPrize, prizeIndex, false)
    return { success: true, wonPrize }
  }
}

function getPresetClaimRejection(
  reward: ActiveRandomReward | undefined,
  prizeIndex: number,
  nowMs = Date.now(),
): ClaimResult | null {
  if (!reward) return { success: false, reason: 'not_found' }
  const claimRejection = getClaimRejection(reward, nowMs)
  if (claimRejection) return claimRejection
  return prizeIndex < 0 || prizeIndex >= reward.prizes.length ? { success: false, reason: 'not_found' } : null
}

function selectRandomPrize(prizes: PrizeConfig[], rng: RngFunction = Math.random): number {
  const hasWeights = prizes.some((p) => p.weight !== undefined)
  if (!hasWeights) return Math.floor(rng() * prizes.length)

  const totalWeight = prizes.reduce((sum, p) => sum + (p.weight ?? 1), 0)
  let random = rng() * totalWeight
  for (let i = 0; i < prizes.length; i++) {
    const prize = prizes[i]
    if (prize === undefined) continue
    random -= prize.weight ?? 1
    if (random <= 0) return i
  }

  return prizes.length - 1
}
