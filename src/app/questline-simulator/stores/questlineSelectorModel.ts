import type {
  ActiveQuestline,
  AssetKey,
  OverallStatus,
  QuestDisplayStatus,
  QuestlinePhase,
  QuestlineViewModel,
  QuestStatus,
  QuestViewModel,
  VisualStyle,
} from '@/app/questline-simulator/types'
import { calculatePhase, getTimerLabel, getTimerTarget } from '@/app/questline-simulator/utils/calculatePhase'
import { getDisplayStatus, isQuestClaimable } from '@/app/questline-simulator/utils/getDisplayStatus'
import { generateProgressLabel } from '@/app/questline-simulator/utils/generators/generateText'
import { calculateProgressPercent } from '@/app/questline-simulator/utils/progressCalculator'
import { findActiveQuestIndex } from '@/app/questline-simulator/utils/stateTransitions'

const TIMER_VISIBLE_STATUSES: OverallStatus[] = ['in_progress', 'unclaimed', 'claimed']

/**
 * Lightweight info for icon rendering.
 */
export interface QuestlineIconInfo {
  /** Whether the questline exists */
  isActive: boolean
  /** Timer countdown target (phase-aware) */
  timerTarget: number
  /** Whether the questline is expired */
  isExpired: boolean
  /** Progress as percentage (0-100) */
  progress: number
  /** Whether there are unclaimed rewards (show CLAIM button) */
  hasUnclaimedRewards: boolean
  /** Visual style for dialog type determination */
  visualStyle: VisualStyle
  /** Quest count for dialog type determination */
  questCount: number
}

/**
 * Default empty view model for when no questline is found.
 */
export const EMPTY_VIEW_MODEL: QuestlineViewModel = {
  isActive: false,
  isExpired: false,
  phase: 'expired',
  canEarnProgress: false,
  canClaim: false,
  overallProgress: 0,
  expiresAt: 0,
  timerLabel: '',
  timerTarget: 0,
  visualStyle: 'normal',
  quests: [],
  activeQuestIndex: null,
  bonusClaimable: false,
  bonusClaimed: false,
  bonusRewards: [],
}

/**
 * Default empty icon info for when no questline is found.
 */
export const EMPTY_ICON_INFO: QuestlineIconInfo = {
  isActive: false,
  timerTarget: 0,
  isExpired: false,
  progress: 0,
  hasUnclaimedRewards: false,
  visualStyle: 'normal',
  questCount: 0,
}

/**
 * Maps a QuestStatus or QuestDisplayStatus to the corresponding asset key for Figma images.
 */
export function statusToAssetKey(status: QuestStatus | QuestDisplayStatus): AssetKey {
  switch (status) {
    case 'locked':
    case 'missed':
      return 'locked'
    case 'in_progress':
      return 'active'
    case 'unclaimed':
      return 'unclaimed'
    case 'completed':
      return 'completed'
    default:
      return 'locked'
  }
}

/**
 * Builds a QuestlineViewModel from an ActiveQuestline.
 */
export function buildQuestlineViewModel(questline: ActiveQuestline | null, now: number): QuestlineViewModel {
  if (!questline) {
    return EMPTY_VIEW_MODEL
  }

  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    now,
  )

  const isExpired = phase === 'expired'
  const canEarnProgress = phase === 'active'
  const canClaim = phase !== 'expired'

  const timerLabel = getTimerLabel(phase)
  const timerTarget = getTimerTarget(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    phase,
  )

  const overallProgress = calculateOverallProgress(questline)
  const quests = questline.quests.map((quest, index) => createQuestViewModel(quest, index, phase))
  const activeQuestIndex = findActiveQuestIndex(questline.quests)
  const { bonusClaimable, allQuestsClaimed } = getBonusState(questline, canClaim)
  const allRewardsClaimed = allQuestsClaimed && questline.bonusReward.claimed
  const overallStatus = getOverallStatus({
    isExpired,
    allRewardsClaimed,
    bonusClaimable,
    hasUnclaimedQuest: questline.quests.some((quest) => quest.status === 'unclaimed'),
    bonusClaimed: questline.bonusReward.claimed,
    allQuestsClaimed,
  })

  return {
    isActive: true,
    isExpired,
    phase,
    canEarnProgress,
    canClaim,
    overallProgress,
    expiresAt: questline.expiresAt,
    timerLabel,
    timerTarget,
    visualStyle: questline.config.visualStyle,
    quests,
    activeQuestIndex,
    bonusClaimable,
    bonusClaimed: questline.bonusReward.claimed,
    bonusRewards: questline.bonusReward.rewards,
    overallStatus,
    shouldShowTimer: TIMER_VISIBLE_STATUSES.includes(overallStatus),
    displayName: questline.config.displayName,
    displayDescription: questline.config.displayDescription,
    headerImageUrl: questline.config.headerImageUrl,
    completedHeaderUrl: questline.config.completedHeaderUrl,
    listHeaderImageUrlUserLost: questline.config.listHeaderImageUrlUserLost,
    linkBackToSelectedQuestlineTemplateCode: questline.config.linkBackToSelectedQuestlineTemplateCode,
    termsUrl: questline.config.termsUrl,
  }
}

/**
 * Builds a QuestlineIconInfo from an ActiveQuestline.
 */
export function buildQuestlineIconInfo(questline: ActiveQuestline | null, now: number): QuestlineIconInfo {
  if (!questline) {
    return EMPTY_ICON_INFO
  }

  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    now,
  )

  const timerTarget = getTimerTarget(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    phase,
  )

  return {
    isActive: true,
    timerTarget,
    isExpired: phase === 'expired',
    progress: calculateOverallProgress(questline),
    hasUnclaimedRewards: hasUnclaimedRewards(questline, phase),
    visualStyle: questline.config.visualStyle,
    questCount: questline.quests.length,
  }
}

function createQuestViewModel(
  quest: ActiveQuestline['quests'][number],
  index: number,
  phase: QuestlinePhase,
): QuestViewModel {
  return {
    index,
    title: quest.title,
    description: quest.description,
    progressEvent: quest.progressEvent,
    progress: quest.progressCurrent,
    target: quest.progressTarget,
    progressPercent: calculateProgressPercent(quest.progressCurrent, quest.progressTarget),
    progressLabel: generateProgressLabel(quest.progressCurrent, quest.progressTarget, quest.progressEvent),
    status: quest.status,
    displayStatus: getDisplayStatus(quest.status, phase),
    claimable: isQuestClaimable(quest.status, phase),
    rewards: quest.rewards,
  }
}

function calculateOverallProgress(questline: ActiveQuestline): number {
  const totalProgress = questline.quests.reduce((sum, quest) => {
    return sum + calculateProgressPercent(quest.progressCurrent, quest.progressTarget)
  }, 0)
  return questline.quests.length > 0 ? Math.round(totalProgress / questline.quests.length) : 0
}

function hasUnclaimedRewards(questline: ActiveQuestline, phase: QuestlinePhase): boolean {
  if (phase === 'expired') return false

  const hasQuests = questline.quests.length > 0
  const hasUnclaimedQuest = questline.quests.some((quest) => quest.status === 'unclaimed')

  const allQuestsClaimed = hasQuests && questline.quests.every((quest) => quest.status === 'completed')
  const hasBonusToClaimNow = allQuestsClaimed && !questline.bonusReward.claimed

  return hasUnclaimedQuest || hasBonusToClaimNow
}

function getBonusState(
  questline: ActiveQuestline,
  canClaim: boolean,
): { bonusClaimable: boolean; allQuestsClaimed: boolean } {
  const hasQuests = questline.quests.length > 0
  const allQuestsProgressComplete =
    hasQuests && questline.quests.every((quest) => quest.status === 'unclaimed' || quest.status === 'completed')
  const allQuestsClaimed = hasQuests && questline.quests.every((quest) => quest.status === 'completed')

  return {
    bonusClaimable: allQuestsProgressComplete && !questline.bonusReward.claimed && canClaim,
    allQuestsClaimed,
  }
}

function getOverallStatus(params: {
  isExpired: boolean
  allRewardsClaimed: boolean
  bonusClaimable: boolean
  hasUnclaimedQuest: boolean
  bonusClaimed: boolean
  allQuestsClaimed: boolean
}): OverallStatus {
  if (params.isExpired) return 'expired'
  if (params.allRewardsClaimed) return 'completed'
  if (params.bonusClaimable || params.hasUnclaimedQuest) return 'unclaimed'
  if (params.bonusClaimed && !params.allQuestsClaimed) return 'claimed'
  return 'in_progress'
}
