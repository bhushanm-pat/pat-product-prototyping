/**
 * Global Dialog Helpers
 *
 * Shared helpers for root-mounted dialog hosts.
 * Keeps registry view-model mapping and card-pack reward side effects reusable.
 *
 * @module globalDialogHelpers
 */

import { useMemo } from 'react'
import { DEFAULT_BRAND_ID, useBrandId } from '@/app/brands'
import type { ChainOfferDialogProps } from '@/app/components/dialogs/ChainOfferDialog/ChainOfferDialog'
import { getChainOfferDialogArt } from '@/app/components/feature-swimlane/featureIconAssets'
import { routeCollectiblePackRewards } from '@/app/rewards/collectiblePackRewards'
import { useChainOfferViewModel, HEADER_IMAGE } from '@/app/chainoffer-simulator'
import { useQuestlineViewModel } from '@/app/questline-simulator'
import type { QuestDisplayStatus } from '@/app/questline-simulator'
import type { QuestLineDialogProps } from '@/app/types/questline'
import { resolveDialogRewardIcon } from '@/app/utils/dialog-assets/megabonanzaDialogAssets'
import { getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'

/** Maps reward type to icon URL */
const REWARD_ICON_MAP: Record<string, string> = {
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  FS: '/assets/images/rewards/free-spins.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  XP: '/assets/images/rewards/badge.webp',
  BADGE: '/assets/images/rewards/badge.webp',
  RANDOM: '/assets/images/rewards/random.webp',
  COLLECTIBLE_PACK: '/assets/images/cards/packs/card-pack-basic.webp',
  AVATAR_FRAME: '/assets/images/rewards/badge.webp',
  AVATAR: getDefaultRewardAvatarSrc(),
}

/**
 * Provides the get Reward Icon Url runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getRewardIconUrl(type: string, brandId = DEFAULT_BRAND_ID): string {
  const fallbackIconUrl = REWARD_ICON_MAP[type] ?? '/assets/images/rewards/gold-coins.webp'
  return resolveDialogRewardIcon(brandId, type, fallbackIconUrl)
}

/**
 * Opens card packs for any COLLECTIBLE_PACK rewards in the array.
 * Called after a successful claim in any feature.
 */
export function openCardPacksFromRewards(rewards: Array<{ type: string; packType?: string }>) {
  routeCollectiblePackRewards(rewards, { delivery: 'open' })
}

/**
 * Maps display status to dialog-compatible status.
 *
 * The dialog components expect the original 4 statuses, not 'missed'.
 * This function handles the conversion for expired/forfeited quests.
 *
 * @param displayStatus - The display status from the ViewModel
 * @returns A dialog-compatible status string
 */
function mapDisplayStatusToDialogStatus(
  displayStatus: QuestDisplayStatus,
): 'locked' | 'in_progress' | 'unclaimed' | 'completed' {
  switch (displayStatus) {
    case 'missed':
      return 'locked'
    case 'locked':
      return 'locked'
    case 'in_progress':
      return 'in_progress'
    case 'unclaimed':
      return 'unclaimed'
    case 'completed':
      return 'completed'
  }
}

/**
 * Hook to transform chain offer ViewModel into dialog props format.
 *
 * Converts the internal chain offer state representation into the props
 * expected by the ChainOfferDialog component.
 *
 * @param offerId - The ID of the chain offer to get props for, or null
 * @returns Dialog props object or null if no active offer
 */
export function useChainOfferDialogProps(
  offerId: string | null,
): Omit<ChainOfferDialogProps, 'isOpen' | 'onClose' | 'animationType'> | null {
  const brandId = useBrandId()
  const viewModel = useChainOfferViewModel(offerId)

  return useMemo(() => {
    if (!viewModel.isActive) return null

    return {
      imageSrc: getChainOfferDialogArt(brandId, HEADER_IMAGE),
      endTime: viewModel.expiresAt,
      title: viewModel.title,
      items: viewModel.items.map((item) => ({
        id: item.id,
        name: item.name,
        position: item.position,
        status: item.status,
        type: item.type,
        price: item.price,
        rewards: item.rewards.map((r) => ({
          type: r.type,
          amount: r.amount,
          packType: r.packType,
          frameId: r.frameId,
          avatarId: r.avatarId,
          iconUrl: getRewardIconUrl(r.type, brandId),
        })),
        backgroundImage: getChainOfferDialogArt(brandId, item.backgroundImage),
        canInteract: item.canInteract,
      })),
      termsUrl: 'https://example.com/terms',
    }
  }, [viewModel, brandId])
}

/**
 * Hook to transform questline ViewModel into dialog props format.
 *
 * Converts the internal questline state representation into the props
 * expected by the QuestLineDialog and SimpleQuestDialog components.
 *
 * @param questlineId - The ID of the questline to get props for, or null
 * @returns Dialog props object or null if no active questline
 */
export function useQuestlineDialogProps(questlineId: string | null): QuestLineDialogProps | null {
  const brandId = useBrandId()
  const viewModel = useQuestlineViewModel(questlineId)

  return useMemo((): QuestLineDialogProps | null => {
    if (!viewModel.isActive) return null

    const isSimple = viewModel.quests.length === 1
    const title = viewModel.displayName ?? (isSimple ? 'Simple Quest' : 'Questline Challenge')

    const mainDescription = isSimple
      ? (viewModel.quests[0]?.description ?? 'Complete this quest!')
      : (viewModel.displayDescription ?? 'Complete all quests to unlock the grand prize!')

    let timerLabel: 'Ends in' | 'Claim by' | 'Expired' = 'Ends in'
    if (viewModel.phase === 'claim') {
      timerLabel = 'Claim by'
    } else if (viewModel.phase === 'expired') {
      timerLabel = 'Expired'
    }

    // Timer target is guaranteed to be a number from the ViewModel
    const endTime = viewModel.timerTarget

    const props: QuestLineDialogProps = {
      isOpen: true,
      questlineCode: questlineId ?? 'live-questline',
      title,
      description: mainDescription,
      headerImageUrl: viewModel.headerImageUrl ?? '/assets/images/questlines/header.webp',
      endTime,
      timerLabel,
      // Timer shows only when overallStatus is in_progress, unclaimed, or claimed
      // Timer hides when overallStatus is completed or expired
      shouldShowTimer: viewModel.shouldShowTimer === false ? false : true,
      quests: viewModel.quests.map((q) => ({
        questCode: `quest-${String(q.index)}`,
        title: q.title,
        description: q.description,
        status: mapDisplayStatusToDialogStatus(q.displayStatus),
        progress: q.progressPercent,
        ranking: q.index + 1,
        rewards: q.rewards.map((r) => ({
          type: r.type,
          amount: r.amount,
          packType: r.packType,
          frameId: r.frameId,
          avatarId: r.avatarId,
          iconUrl: getRewardIconUrl(r.type, brandId),
        })),
      })),
      bonusReward: {
        rewards: viewModel.bonusRewards.map((r) => ({
          type: r.type,
          amount: r.amount,
          packType: r.packType,
          frameId: r.frameId,
          avatarId: r.avatarId,
          iconUrl: getRewardIconUrl(r.type, brandId),
        })),
        claimed: viewModel.bonusClaimed || !viewModel.canClaim,
        progressRequired: viewModel.quests.length,
      },
      overallStatus: viewModel.overallStatus,
      activeQuestIndex: viewModel.activeQuestIndex,
      completedHeaderUrl: viewModel.completedHeaderUrl,
      listHeaderImageUrlUserLost: viewModel.listHeaderImageUrlUserLost,
      linkBackToSelectedQuestlineTemplateCode: viewModel.linkBackToSelectedQuestlineTemplateCode,
      termsUrl: viewModel.termsUrl,
      onClose: () => {},
    }

    return props
  }, [viewModel, questlineId, brandId])
}
