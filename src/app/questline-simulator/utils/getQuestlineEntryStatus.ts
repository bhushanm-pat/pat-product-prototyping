/**
 * Questline Entry Status Utility
 *
 * Determines the display status for questline icons based on production logic.
 * This status controls what timer/label is shown on the icon.
 *
 * Priority order:
 * 1. 'unclaimed' - If in claim phase with unclaimed rewards
 * 2. 'completed' - If all rewards have been claimed
 * 3. 'expired' - If expired without unclaimed rewards (missed deadline)
 * 4. 'in_progress' - Active questline still being worked on
 */

import type { ActiveQuestline } from '../types'
import { calculatePhase } from './calculatePhase'
import { coalesce } from '@/shared/utils/guards'

export type QuestlineEntryStatus = 'unclaimed' | 'completed' | 'in_progress' | 'expired'

/**
 * Determines the entry status for a questline based on production logic.
 *
 * This status is used to determine:
 * - What text/button is shown on the icon timer area
 * - Whether the timer should be disabled/greyed out
 *
 * @param questline - The active questline to check
 * @returns The entry status: 'unclaimed' | 'completed' | 'in_progress' | 'expired'
 */
export function getQuestlineEntryStatus(questline: ActiveQuestline): QuestlineEntryStatus {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    coalesce(questline.config.claimWindowMinutes, 0),
  )
  const hasQuests = questline.quests.length > 0

  // Check if there are any unclaimed rewards
  const hasUnclaimedQuestRewards = questline.quests.some((q) => q.status === 'unclaimed')

  // Bonus is "unlocked" when ALL quests have been claimed (status === 'completed')
  const allQuestsClaimedForBonus = hasQuests && questline.quests.every((q) => q.status === 'completed')
  const hasUnclaimedBonusReward = allQuestsClaimedForBonus && !questline.bonusReward.claimed
  const hasUnclaimedRewards = hasUnclaimedQuestRewards || hasUnclaimedBonusReward

  // Check if all rewards are claimed (all quests completed AND bonus claimed)
  const allQuestsClaimed = hasQuests && questline.quests.every((q) => q.status === 'completed')
  const bonusClaimed = questline.bonusReward.claimed
  const allRewardsClaimed = allQuestsClaimed && bonusClaimed

  // Check if user completed anything (either has unclaimed/completed quests, or bonus claimed)
  const hasCompletedQuests = questline.quests.some((q) => q.status === 'unclaimed' || q.status === 'completed')
  const hasCompletedAnything = hasCompletedQuests || questline.bonusReward.claimed

  // Priority 1: All rewards claimed → completed (regardless of phase)
  if (allRewardsClaimed && hasCompletedAnything) {
    return 'completed'
  }

  // Priority 2: Unclaimed rewards during active/claim phase → unclaimed
  if (hasUnclaimedRewards && phase !== 'expired') {
    return 'unclaimed'
  }

  // Priority 3: Expired → expired (missed deadline)
  if (phase === 'expired') {
    return 'expired'
  }

  // Priority 4: Default - still in progress (show countdown timer)
  return 'in_progress'
}

/**
 * Determines if a questline should be visible in the icon list.
 *
 * @param questline - The questline to check
 * @param showInactive - Whether to show expired/completed questlines
 * @returns true if the questline should be shown
 */
export function shouldShowQuestlineIcon(questline: ActiveQuestline, showInactive: boolean = true): boolean {
  if (showInactive) {
    return true
  }

  const status = getQuestlineEntryStatus(questline)
  // Hide completed and expired when showInactive is false
  return status !== 'completed' && status !== 'expired'
}
