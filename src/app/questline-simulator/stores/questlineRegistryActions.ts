import type { CreateRegistryStoreOptions } from '@/app/simulator-shared'
import { routeAvatarRewards } from '@/app/rewards/avatarRewards'
import { routeCollectiblePackRewards } from '@/app/rewards/collectiblePackRewards'
import { routeCosmeticRewards } from '@/app/rewards/cosmeticRewards'
import type { ActiveQuest, ActiveQuestline, ClaimResult, QuestlineConfig, RecordSpinResult, SpinResult } from '../types'
import { DEFAULT_INITIAL_UNLOCKED_COUNT } from '../constants'
import { calculatePhase } from '../utils/calculatePhase'
import { calculateSpinIncrement, isProgressComplete, isValidSpinResult } from '../utils/progressCalculator'
import { initializeQuestStatuses, getNextQuestStatus } from '../utils/stateTransitions'

export interface QuestlineExtendedActions {
  /** Record a spin result for a specific questline */
  recordSpin: (questlineId: string, spinResult: SpinResult) => RecordSpinResult
  /** Claim reward for a completed quest within a specific questline */
  claimQuestReward: (questlineId: string, questIndex: number) => ClaimResult
  /** Claim the bonus/ultimate reward for a specific questline */
  claimBonusReward: (questlineId: string) => ClaimResult
  /** Force complete a specific quest (debug) */
  debug_completeQuest: (questlineId: string, questIndex: number) => void
  /** Reset all progress for a questline (debug) */
  debug_resetProgress: (questlineId: string) => void
}

type QuestlineRegistryOptions = CreateRegistryStoreOptions<
  QuestlineConfig,
  ActiveQuestline,
  object,
  QuestlineExtendedActions
>
type QuestlineSet = Parameters<NonNullable<QuestlineRegistryOptions['createExtendedActions']>>[0]
type QuestlineGet = Parameters<NonNullable<QuestlineRegistryOptions['createExtendedActions']>>[1]
type QuestlineHelpers = Parameters<NonNullable<QuestlineRegistryOptions['createExtendedActions']>>[2]

interface ActiveQuestContext {
  activeIndex: number
  activeQuest: ActiveQuest
}

interface SpinProgressUpdate {
  cappedProgress: number
  excessProgress: number
  isComplete: boolean
  newStatus: ActiveQuest['status']
}

interface CarryoverState {
  remainingExcess: number
  lastCompletedIndex: number
}

interface CarryoverStepResult extends CarryoverState {
  shouldBreak: boolean
}

function routeClaimedRewards(rewards: ActiveQuest['rewards']): void {
  routeCollectiblePackRewards(rewards, { delivery: 'open' })
  routeCosmeticRewards(rewards)
  routeAvatarRewards(rewards)
}

/**
 * Creates questline-specific registry actions.
 *
 * @returns Extended actions for progress, claims, and debug controls.
 */
export function createQuestlineExtendedActions(
  set: QuestlineSet,
  _get: QuestlineGet,
  helpers: QuestlineHelpers,
): QuestlineExtendedActions {
  void _get
  return {
    recordSpin: createRecordSpinAction(helpers),
    claimQuestReward: createClaimQuestRewardAction(set, helpers),
    claimBonusReward: createClaimBonusRewardAction(set, helpers),
    debug_completeQuest: createDebugCompleteQuestAction(set),
    debug_resetProgress: createDebugResetProgressAction(set),
  }
}

function createRecordSpinAction(helpers: QuestlineHelpers): QuestlineExtendedActions['recordSpin'] {
  return (questlineId, spinResult) => {
    const questline = helpers.getItems().get(questlineId)
    const rejection = getRecordSpinRejection(questline)
    if (rejection) return rejection
    if (!isValidSpinResult(spinResult)) return { applied: false, reason: 'invalid_spin' }

    const activeContext = getActiveQuestContext(questline)
    if (!activeContext) return { applied: false, reason: 'no_active_quest' }

    const progressUpdate = getSpinProgressUpdate(activeContext.activeQuest, spinResult)
    helpers.updateItem(questlineId, (currentQuestline) => {
      return updateQuestlineAfterSpin(currentQuestline, activeContext, progressUpdate)
    })

    return { applied: true }
  }
}

function getRecordSpinRejection(questline: ActiveQuestline | undefined): RecordSpinResult | null {
  if (!questline) return { applied: false, reason: 'no_questline' }

  const phase = calculatePhase(questline.expiresAt, questline.allQuestsCompletedAt, questline.config.claimWindowMinutes)
  if (phase === 'claim') return { applied: false, reason: 'claim_phase' }
  if (phase === 'expired') return { applied: false, reason: 'expired' }

  return null
}

function getActiveQuestContext(questline: ActiveQuestline | undefined): ActiveQuestContext | null {
  const activeIndex = questline?.quests.findIndex((q) => q.status === 'in_progress') ?? -1
  if (!questline || activeIndex === -1) return null

  const activeQuest = questline.quests[activeIndex]
  return activeQuest ? { activeIndex, activeQuest } : null
}

function getSpinProgressUpdate(activeQuest: ActiveQuest, spinResult: SpinResult): SpinProgressUpdate {
  const increment = calculateSpinIncrement(activeQuest.progressEvent, spinResult)
  const rawNewProgress = activeQuest.progressCurrent + increment
  const cappedProgress = Math.min(rawNewProgress, activeQuest.progressTarget)
  const excessProgress = Math.max(0, rawNewProgress - activeQuest.progressTarget)
  const isComplete = isProgressComplete(cappedProgress, activeQuest.progressTarget)

  return {
    cappedProgress,
    excessProgress,
    isComplete,
    newStatus: getNextQuestStatus(activeQuest.status, isComplete),
  }
}

function updateQuestlineAfterSpin(
  questline: ActiveQuestline,
  activeContext: ActiveQuestContext,
  progressUpdate: SpinProgressUpdate,
): ActiveQuestline {
  const updatedQuests = [...questline.quests]
  const questToUpdate = updatedQuests[activeContext.activeIndex]
  if (!questToUpdate) return questline

  updatedQuests[activeContext.activeIndex] = {
    ...questToUpdate,
    progressCurrent: progressUpdate.cappedProgress,
    status: progressUpdate.newStatus,
  }
  if (progressUpdate.isComplete && progressUpdate.newStatus === 'unclaimed') {
    applyCompletionCarryover(updatedQuests, activeContext, progressUpdate.excessProgress)
  }

  return { ...questline, quests: updatedQuests, allQuestsCompletedAt: getCompletedAt(questline, updatedQuests) }
}

function applyCompletionCarryover(
  quests: ActiveQuest[],
  activeContext: ActiveQuestContext,
  excessProgress: number,
): void {
  let carryoverState: CarryoverState = {
    remainingExcess: excessProgress,
    lastCompletedIndex: activeContext.activeIndex,
  }

  for (let i = activeContext.activeIndex + 1; i < quests.length; i++) {
    const result = processCarryoverQuest(quests, i, activeContext.activeQuest, carryoverState)
    carryoverState = { remainingExcess: result.remainingExcess, lastCompletedIndex: result.lastCompletedIndex }
    if (result.shouldBreak) break
  }
}

function processCarryoverQuest(
  quests: ActiveQuest[],
  index: number,
  activeQuest: ActiveQuest,
  state: CarryoverState,
): CarryoverStepResult {
  const nextQuest = quests[index]
  if (!nextQuest) return { ...state, shouldBreak: false }
  if (shouldStopCarryover(nextQuest, index, state.lastCompletedIndex)) return { ...state, shouldBreak: true }

  unlockNextQuest(quests, index, state.lastCompletedIndex)
  const result = applyExcessProgress(quests[index], activeQuest, state.remainingExcess)
  const nextState = result ? applyCarryoverResult(quests, index, state, result) : state
  return { ...nextState, shouldBreak: shouldStopAfterCarryover(index, nextState) }
}

function applyCarryoverResult(
  quests: ActiveQuest[],
  index: number,
  state: CarryoverState,
  result: { quest: ActiveQuest; remainingExcess: number; completed: boolean },
): CarryoverState {
  quests[index] = result.quest
  return {
    remainingExcess: result.remainingExcess,
    lastCompletedIndex: result.completed ? index : state.lastCompletedIndex,
  }
}

function shouldStopCarryover(quest: ActiveQuest, index: number, lastCompletedIndex: number): boolean {
  return quest.status !== 'locked' && index > lastCompletedIndex + 1
}

function shouldStopAfterCarryover(index: number, state: CarryoverState): boolean {
  return state.remainingExcess <= 0 && index >= state.lastCompletedIndex + 1
}

function unlockNextQuest(quests: ActiveQuest[], index: number, lastCompletedIndex: number): void {
  const quest = quests[index]
  if (!quest || index !== lastCompletedIndex + 1 || quest.status !== 'locked') return

  quests[index] = { ...quest, status: 'in_progress', progressCurrent: quest.progressCurrent }
}

function applyExcessProgress(
  quest: ActiveQuest | undefined,
  activeQuest: ActiveQuest,
  remainingExcess: number,
): { quest: ActiveQuest; remainingExcess: number; completed: boolean } | null {
  if (!quest || remainingExcess <= 0 || quest.progressEvent !== activeQuest.progressEvent) return null

  const questNewProgress = Math.min(remainingExcess, quest.progressTarget)
  const completed = isProgressComplete(questNewProgress, quest.progressTarget)
  return {
    quest: { ...quest, progressCurrent: questNewProgress, status: completed ? 'unclaimed' : 'in_progress' },
    remainingExcess: Math.max(0, remainingExcess - quest.progressTarget),
    completed,
  }
}

function getCompletedAt(questline: ActiveQuestline, quests: ActiveQuest[]): number {
  const allFinished = quests.every((q) => q.status === 'unclaimed' || q.status === 'completed')
  return allFinished && questline.allQuestsCompletedAt === 0 ? Date.now() : questline.allQuestsCompletedAt
}

function createClaimQuestRewardAction(
  set: QuestlineSet,
  helpers: QuestlineHelpers,
): QuestlineExtendedActions['claimQuestReward'] {
  return (questlineId, questIndex) => {
    const questline = helpers.getItems().get(questlineId)
    const rejection = getQuestRewardClaimRejection(questline, questIndex)
    if (rejection) return rejection
    const claimedRewards = questline?.quests[questIndex]?.rewards ?? []

    set((state) => {
      const currentQuestline = state.items.get(questlineId)
      if (!currentQuestline) return {}

      const updatedQuests = [...currentQuestline.quests]
      const questToComplete = updatedQuests[questIndex]
      if (!questToComplete) return {}
      updatedQuests[questIndex] = { ...questToComplete, status: 'completed' }

      const newItems = new Map(state.items)
      newItems.set(questlineId, { ...currentQuestline, quests: updatedQuests })
      return { items: newItems }
    })

    routeClaimedRewards(claimedRewards)
    return { success: true }
  }
}

function getQuestRewardClaimRejection(questline: ActiveQuestline | undefined, questIndex: number): ClaimResult | null {
  if (!questline) return { success: false, reason: 'not_ready' }
  const phase = calculatePhase(questline.expiresAt, questline.allQuestsCompletedAt, questline.config.claimWindowMinutes)
  if (phase === 'expired') return { success: false, reason: 'expired' }

  const quest = questline.quests[questIndex]
  if (!quest) return { success: false, reason: 'not_ready' }
  if (quest.status === 'locked') return { success: false, reason: 'quest_locked' }
  if (quest.status === 'completed') return { success: false, reason: 'already_claimed' }
  return quest.status !== 'unclaimed' ? { success: false, reason: 'not_ready' } : null
}

function createClaimBonusRewardAction(
  set: QuestlineSet,
  helpers: QuestlineHelpers,
): QuestlineExtendedActions['claimBonusReward'] {
  return (questlineId) => {
    const questline = helpers.getItems().get(questlineId)
    const rejection = getBonusClaimRejection(questline)
    if (rejection) return rejection
    const claimedRewards = questline?.bonusReward.rewards ?? []

    set((state) => {
      const currentQuestline = state.items.get(questlineId)
      if (!currentQuestline) return {}

      const newItems = new Map(state.items)
      newItems.set(questlineId, {
        ...currentQuestline,
        bonusReward: { ...currentQuestline.bonusReward, claimed: true },
      })
      return { items: newItems }
    })

    routeClaimedRewards(claimedRewards)
    return { success: true }
  }
}

function getBonusClaimRejection(questline: ActiveQuestline | undefined): ClaimResult | null {
  if (!questline) return { success: false, reason: 'not_ready' }
  const phase = calculatePhase(questline.expiresAt, questline.allQuestsCompletedAt, questline.config.claimWindowMinutes)
  if (phase === 'expired') return { success: false, reason: 'expired' }
  if (questline.bonusReward.claimed) return { success: false, reason: 'already_claimed' }

  return allQuestProgressComplete(questline) ? null : { success: false, reason: 'not_ready' }
}

function allQuestProgressComplete(questline: ActiveQuestline): boolean {
  return (
    questline.quests.length > 0 && questline.quests.every((q) => q.status === 'unclaimed' || q.status === 'completed')
  )
}

function createDebugCompleteQuestAction(set: QuestlineSet): QuestlineExtendedActions['debug_completeQuest'] {
  return (questlineId, questIndex) => {
    set((state) => {
      const currentQuestline = state.items.get(questlineId)
      const quest = currentQuestline?.quests[questIndex]
      if (!currentQuestline || !quest) return {}

      const updatedQuests = [...currentQuestline.quests]
      updatedQuests[questIndex] = { ...quest, progressCurrent: quest.progressTarget, status: 'unclaimed' }

      const newItems = new Map(state.items)
      newItems.set(questlineId, { ...currentQuestline, quests: updatedQuests })
      return { items: newItems }
    })
  }
}

function createDebugResetProgressAction(set: QuestlineSet): QuestlineExtendedActions['debug_resetProgress'] {
  return (questlineId) => {
    set((state) => {
      const currentQuestline = state.items.get(questlineId)
      if (!currentQuestline) return {}

      const now = Date.now()
      const newItems = new Map(state.items)
      newItems.set(questlineId, {
        ...currentQuestline,
        quests: resetQuestProgress(currentQuestline),
        allQuestsCompletedAt: 0,
        bonusReward: { ...currentQuestline.bonusReward, claimed: false },
        expiresAt: now + currentQuestline.config.durationMinutes * 60 * 1000,
        startedAt: now,
      })
      return { items: newItems }
    })
  }
}

function resetQuestProgress(questline: ActiveQuestline): ActiveQuest[] {
  const initialStatuses = initializeQuestStatuses(
    questline.quests.length,
    questline.config.initialUnlockedCount ?? DEFAULT_INITIAL_UNLOCKED_COUNT,
  )
  return questline.quests.map((q, i) => ({ ...q, progressCurrent: 0, status: initialStatuses[i] ?? 'locked' }))
}
