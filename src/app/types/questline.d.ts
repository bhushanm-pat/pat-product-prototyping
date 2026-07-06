// Questline Dialog Types
import type { AnimationType } from '../animations/revealAnimations'
import type { QuestlineReward } from './shared'

export type QuestStatus = 'locked' | 'in_progress' | 'unclaimed' | 'completed'

export type QuestlineOverallStatus =
  'in_progress' | 'unclaimed' | 'claimed' | 'completed' | 'expired' | 'failed' | 'retracted' | 'replaced'

export type RewardType =
  'GC' | 'SC' | 'FREE_SPINS' | 'BADGE' | 'RANDOM' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'

export type Reward = QuestlineReward

export interface Quest {
  questCode: string
  title: string
  description: string
  status: QuestStatus
  progress: number // 0-100
  rewards: Reward[]
  ranking: number
}

export interface BonusReward {
  rewards: Reward[]
  claimed: boolean
  progressRequired: number // Number of quests needed (e.g., 5)
}

export interface BonusRewardsProps extends BonusReward {
  completedQuests: number
  onClaim?: () => void
}

export interface QuestLineDialogProps {
  isOpen: boolean
  questlineCode: string
  title: string
  description: string
  headerImageUrl: string
  endTime: string | number
  /** Timer label prefix: 'Ends in' or 'Claim by'. Defaults to 'Ends in'. */
  timerLabel?: 'Ends in' | 'Claim by' | 'Expired'
  /**
   * Whether to show the timer in the dialog.
   * Based on production logic: timer shows when overallStatus is 'in_progress', 'unclaimed', or 'claimed'.
   * Timer hides when overallStatus is 'completed' or 'expired'.
   * Defaults to true for backwards compatibility.
   */
  shouldShowTimer?: boolean
  quests: Quest[]
  bonusReward: BonusReward
  overallStatus?: QuestlineOverallStatus
  activeQuestIndex?: number | null
  completedHeaderUrl?: string
  listHeaderImageUrlUserLost?: string
  linkBackToSelectedQuestlineTemplateCode?: string
  termsUrl?: string
  onClose: () => void
  onHeaderLinkClick?: () => void
  onQuestAction?: (questCode: string, action: 'go' | 'claim') => void
  onClaimBonus?: () => void
  animationType?: AnimationType
}
