/**
 * Combined Offer Selectors
 *
 * Selectors that combine chain offers, questlines, and random rewards into unified views
 * for UI components that need to display or interact with all offers.
 */

import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { useRandomRewardRegistry } from '@/app/randomreward-simulator/stores/useRandomRewardRegistry'
import { useSelectorClock } from '@/app/simulator-shared'
import {
  calculateChainOfferProgress,
  hasClaimableChainOfferReward,
} from '@/app/chainoffer-simulator/utils/chainOfferDerivedState'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import { calculatePhase } from '@/app/questline-simulator/utils/calculatePhase'
import { getQuestlineConfigDialogType } from '@/app/questline-simulator/utils/getQuestlineDialogType'
import { calculateProgressPercent } from '@/app/questline-simulator/utils/progressCalculator'
import type { DialogType } from '@/app/stores/offers/useSelectedOffer'

// =============================================================================
// TYPES
// =============================================================================

/**
 * Unified offer entry for combined listing
 */
export interface OfferEntry {
  /** Unique offer ID */
  id: string
  /** Offer category */
  type: 'chainOffer' | 'questline' | 'randomReward'
  /**
   * Subtype for more specific categorization:
   * - simple: 1-quest questline with normal style
   * - full: 2+ quest questline with normal style
   * - figma: questline with figma style
   * - sequentialSlim: compact sequential questline
   * - chain: regular chain offer
   * - multioptional: multioptional chain offer
   * - figmaChainOffer: figma-themed chain offer
   * - randomReward: random reward entry
   */
  subtype:
    'simple' | 'full' | 'figma' | 'sequentialSlim' | 'chain' | 'multioptional' | 'figmaChainOffer' | 'randomReward'
  /**
   * Dialog type to open when clicked.
   *
   * Extends the dispatchable {@link DialogType} (the offer dialogs handled by
   * useSelectedOffer) with `'randomReward'`, which opens its own dedicated dialog.
   */
  dialogType: DialogType | 'randomReward'
  /** Expiration timestamp */
  expiresAt: number
  /** Progress percentage (0-100) - not used for random rewards */
  progress: number
  /** Whether there are unclaimed rewards */
  hasUnclaimedRewards: boolean
  /** Whether the offer is expired */
  isExpired: boolean
  /** Whether the offer is completed/claimed */
  isCompleted: boolean
  /** Created/started at timestamp */
  startedAt: number
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Calculates questline overall progress
 */
function calculateQuestlineProgress(questline: ActiveQuestline): number {
  const totalProgress = questline.quests.reduce((sum, quest) => {
    return sum + calculateProgressPercent(quest.progressCurrent, quest.progressTarget)
  }, 0)
  return questline.quests.length > 0 ? Math.round(totalProgress / questline.quests.length) : 0
}

/**
 * Checks if questline has unclaimed rewards
 */
function hasQuestlineUnclaimedRewards(questline: ActiveQuestline, now: number): boolean {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    now,
  )

  if (phase === 'expired') return false

  const hasQuests = questline.quests.length > 0
  const hasUnclaimedQuest = questline.quests.some((q) => q.status === 'unclaimed')
  const allQuestsCompleted = hasQuests && questline.quests.every((q) => q.status === 'completed')
  const hasBonusToClaimNow = allQuestsCompleted && !questline.bonusReward.claimed

  return hasUnclaimedQuest || hasBonusToClaimNow
}

/**
 * Determines questline subtype
 */
function getQuestlineSubtype(config: ActiveQuestline['config']): 'simple' | 'full' | 'figma' | 'sequentialSlim' {
  if (config.visualStyle === 'figma') return 'figma'
  if (config.visualStyle === 'sequential_slim') return 'sequentialSlim'
  if (config.quests.length === 1) return 'simple'
  return 'full'
}

/**
 * Determines chain offer subtype
 */
function getChainOfferSubtype(config: ActiveChainOffer['config']): 'chain' | 'multioptional' | 'figmaChainOffer' {
  if (config.visualStyle === 'figma' || config.visualStyle === 'figma-dynamic') return 'figmaChainOffer'
  return config.offerType === 'MULTIOPTIONAL' ? 'multioptional' : 'chain'
}

/**
 * Gets dialog type for chain offer
 *
 * @param config - Active chain offer config with the visual style to map.
 * @returns Dialog type matching the offer's visual style.
 */
export function getChainOfferDialogType(config: ActiveChainOffer['config']): 'chainOffer' | 'figmaChainOffer' {
  return config.visualStyle === 'figma' || config.visualStyle === 'figma-dynamic' ? 'figmaChainOffer' : 'chainOffer'
}

/**
 * Checks if questline is expired
 */
function isQuestlineExpired(questline: ActiveQuestline, now: number): boolean {
  const phase = calculatePhase(
    questline.expiresAt,
    questline.allQuestsCompletedAt,
    questline.config.claimWindowMinutes,
    now,
  )
  return phase === 'expired'
}

/**
 * Checks if questline is completed (all quests done and bonus claimed)
 */
function isQuestlineCompleted(questline: ActiveQuestline): boolean {
  const hasQuests = questline.quests.length > 0
  const allQuestsCompleted = hasQuests && questline.quests.every((q) => q.status === 'completed')
  return allQuestsCompleted && questline.bonusReward.claimed
}

// =============================================================================
// COMBINED SELECTORS
// =============================================================================

/**
 * Get all offers (chain offers + questlines + random rewards) as unified entries
 */
export function useAllOffers(): OfferEntry[] {
  const chainOffers = useChainOfferRegistry((state) => state.items)
  const questlines = useQuestlineRegistry((state) => state.items)
  const randomRewards = useRandomRewardRegistry((state) => state.items)
  const hasTimedOffers = chainOffers.size > 0 || questlines.size > 0 || randomRewards.size > 0
  const now = useSelectorClock(hasTimedOffers)

  return useMemo(() => {
    const entries: OfferEntry[] = []

    // Add chain offers
    chainOffers.forEach((offer, id) => {
      entries.push({
        id,
        type: 'chainOffer',
        subtype: getChainOfferSubtype(offer.config),
        dialogType: getChainOfferDialogType(offer.config),
        expiresAt: offer.expiresAt,
        progress: calculateChainOfferProgress(offer),
        hasUnclaimedRewards: hasClaimableChainOfferReward(offer, now),
        isExpired: now > offer.expiresAt,
        isCompleted: offer.completed,
        startedAt: offer.startedAt,
      })
    })

    // Add questlines
    questlines.forEach((questline, id) => {
      entries.push({
        id,
        type: 'questline',
        subtype: getQuestlineSubtype(questline.config),
        dialogType: getQuestlineConfigDialogType(questline.config),
        expiresAt: questline.expiresAt,
        progress: calculateQuestlineProgress(questline),
        hasUnclaimedRewards: hasQuestlineUnclaimedRewards(questline, now),
        isExpired: isQuestlineExpired(questline, now),
        isCompleted: isQuestlineCompleted(questline),
        startedAt: questline.startedAt,
      })
    })

    // Add random rewards
    randomRewards.forEach((reward, id) => {
      const isExpired = now > reward.expiresAt
      const isClaimed = reward.status === 'claimed'

      entries.push({
        id,
        type: 'randomReward',
        subtype: 'randomReward',
        dialogType: 'randomReward',
        expiresAt: reward.expiresAt,
        progress: 0, // Random rewards don't have progress
        hasUnclaimedRewards: !isClaimed && !isExpired,
        isExpired,
        isCompleted: isClaimed,
        startedAt: reward.createdAt,
      })
    })

    // Sort by creation time (oldest first)
    return entries.sort((a, b) => a.startedAt - b.startedAt)
  }, [chainOffers, questlines, randomRewards, now])
}

/**
 * Get offer count
 */
export function useOfferCount(): number {
  const chainOfferCount = useChainOfferRegistry((state) => state.items.size)
  const questlineCount = useQuestlineRegistry((state) => state.items.size)
  const randomRewardCount = useRandomRewardRegistry((state) => state.items.size)
  return chainOfferCount + questlineCount + randomRewardCount
}

/**
 * Get initialization status from every offer registry.
 */
export function useOffersInitStatus() {
  const chainOfferInit = useChainOfferRegistry(
    useShallow((state) => ({
      hasInitialized: state.hasInitialized,
      userClearedAll: state.userClearedAll,
    })),
  )
  const questlineInit = useQuestlineRegistry(
    useShallow((state) => ({
      hasInitialized: state.hasInitialized,
      userClearedAll: state.userClearedAll,
    })),
  )
  const randomRewardInit = useRandomRewardRegistry(
    useShallow((state) => ({
      hasInitialized: state.hasInitialized,
      userClearedAll: state.userClearedAll,
    })),
  )

  return useMemo(
    () => ({
      hasInitialized: chainOfferInit.hasInitialized && questlineInit.hasInitialized && randomRewardInit.hasInitialized,
      userClearedAll: chainOfferInit.userClearedAll || questlineInit.userClearedAll || randomRewardInit.userClearedAll,
    }),
    [chainOfferInit, questlineInit, randomRewardInit],
  )
}
