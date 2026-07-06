/**
 * DynamicInPlayIcon
 *
 * Renders an in-game header icon from an icon slot using data from the offer registry.
 * Uses ID-aware selectors to get offer state and displays appropriately.
 *
 * Production behavior (from semantic search analysis):
 * - Questline icons stay visible even when expired (with proper status indication)
 * - Chain offer icons hide when timer expires
 * - Random reward icons hide when claimed or expired
 * - Timer shows based on entry status (same as home icons)
 */

import { useChainOfferIconInfo } from '@/app/chainoffer-simulator/stores/useChainOfferSelectors'
import { useQuestlineIconInfo } from '@/app/questline-simulator/stores/useQuestlineSelectors'
import { useRandomRewardIconInfo, useRandomReward } from '@/app/randomreward-simulator'
import { useQuestline, getQuestlineEntryStatus } from '@/app/questline-simulator'
import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'
import {
  getQuestlineIconAlt,
  getQuestlineTimerDisplay,
  getSelectableOfferFromIconSlot,
  type QuestlineIconSlotType,
} from '@/app/hooks/iconSlotPresentation'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import { useRandomRewardActions as useNewWheelActions } from '@/app/stores/features/useRandomRewardStore'
import type { IconSlot } from '@/app/hooks/useIconSlots'
import { getFeatureIconSrc } from '@/app/components/feature-swimlane/featureIconAssets'
import { openSimulatorRandomRewardWheel } from '@/app/randomreward-simulator/randomRewardDialogAdapter'
import { InPlayHeaderIcon } from './InPlayHeaderIcon'
import { LotteryInPlayIcon } from './LotteryInPlayIcon'
import { useBrand } from '@/app/brands'

// =============================================================================
// INNER COMPONENTS
// =============================================================================

interface ChainOfferIconContentProps {
  offerId: string
  onClick: () => void
  iconType?: 'chainOffer' | 'figmaChainOffer'
}

/**
 * Chain Offer In-Play Icon
 *
 * Production behavior:
 * - Shows icon + timer
 * - NO progress bar
 * - Hides when timer expires
 */
function ChainOfferInPlayIcon({ offerId, onClick, iconType = 'chainOffer' }: ChainOfferIconContentProps) {
  const info = useChainOfferIconInfo(offerId)
  const timerText = useCountdownTimer(info.expiresAt)
  const brand = useBrand()

  // Chain offers hide when expired (matches production)
  if (!info.isActive || info.isExpired || info.isCompleted) {
    return null
  }

  return (
    <InPlayHeaderIcon
      data-testid='dynamic-in-play-icon-in-play-header-icon'
      icon={getFeatureIconSrc(brand.id, iconType)}
      alt={iconType === 'figmaChainOffer' ? 'Figma Chain Offer' : 'Chain Offer'}
      timerText={timerText}
      onClick={onClick}
    />
  )
}

interface QuestlineIconContentProps {
  offerId: string
  slotType: QuestlineIconSlotType
  onClick: () => void
}

/**
 * Questline In-Play Icon
 *
 * Production behavior:
 * - Shows icon + progress ring + timer/label
 * - Timer/label depends on entry status
 * - Stays visible even when expired
 */
function QuestlineInPlayIcon({ offerId, slotType, onClick }: QuestlineIconContentProps) {
  const info = useQuestlineIconInfo(offerId)
  const questline = useQuestline(offerId)
  const timerText = useCountdownTimer(info.timerTarget)
  const brand = useBrand()

  if (!info.isActive || !questline) {
    return null
  }

  // Calculate entry status to determine timer display
  const entryStatus = getQuestlineEntryStatus(questline)
  const display = getQuestlineTimerDisplay(entryStatus, timerText)

  return (
    <InPlayHeaderIcon
      data-testid='dynamic-in-play-icon-in-play-header-icon-2'
      icon={getFeatureIconSrc(brand.id, slotType)}
      alt={getQuestlineIconAlt(slotType)}
      progress={info.progress}
      timerText={display.timerText}
      claimButtonText={display.claimButtonText}
      onClick={onClick}
    />
  )
}

// =============================================================================
// RANDOM REWARD IN-PLAY ICON
// =============================================================================

interface RandomRewardInPlayIconProps {
  offerId: string
}

/**
 * Random Reward In-Play Icon
 *
 * Production behavior:
 * - Shows icon + timer
 * - NO progress bar
 * - Hides when claimed or expired
 * - Clicking opens the wheel dialog directly
 */
function RandomRewardInPlayIcon({ offerId }: RandomRewardInPlayIconProps) {
  const info = useRandomRewardIconInfo(offerId)
  const reward = useRandomReward(offerId)
  const timerText = useCountdownTimer(info.expiresAt)
  const { assignReward, openWheel, clearAllRewards } = useNewWheelActions()
  const brand = useBrand()
  const brandDomain = brand.domain ?? 'playfame.com'

  // Hide when claimed or expired
  if (!info.isActive || info.isExpired || info.isClaimed || !reward) {
    return null
  }

  const handleClick = () => {
    openSimulatorRandomRewardWheel(reward, brandDomain, { clearAllRewards, assignReward, openWheel })
  }

  return (
    <InPlayHeaderIcon
      data-testid='dynamic-in-play-icon-click'
      icon={getFeatureIconSrc(brand.id, 'randomReward')}
      alt='Random Reward'
      timerText={timerText}
      onClick={handleClick}
    />
  )
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

interface DynamicInPlayIconProps {
  /** The icon slot to render */
  slot: IconSlot
}

/**
 * Dynamic in-play header icon that renders based on slot content.
 * Uses ID-aware selectors to display correct offer state.
 */
export function DynamicInPlayIcon({ slot }: DynamicInPlayIconProps) {
  const { selectOffer } = useSelectedOfferActions()

  // Lottery Check (Special case: offer is null)
  if (slot.type === 'lottery') {
    return <LotteryInPlayIcon />
  }

  if (!slot.offerId || !slot.type || !slot.dialogType || !slot.offer) {
    return null
  }

  const selectedOffer = getSelectableOfferFromIconSlot(slot)
  const handleClick = () => {
    if (selectedOffer === null) return

    // Chain offers and questlines use the shared offer selection
    selectOffer(selectedOffer.offerId, selectedOffer.offerType, selectedOffer.dialogType)
  }

  if (slot.offer.type === 'chainOffer') {
    if (slot.type === 'figmaChainOffer') {
      return (
        <ChainOfferInPlayIcon
          data-testid='dynamic-in-play-icon-click-2'
          offerId={slot.offerId}
          onClick={handleClick}
          iconType='figmaChainOffer'
        />
      )
    }
    return (
      <ChainOfferInPlayIcon data-testid='dynamic-in-play-icon-click-3' offerId={slot.offerId} onClick={handleClick} />
    )
  }

  // Random rewards handle their own click logic internally
  if (slot.offer.type === 'randomReward') {
    return <RandomRewardInPlayIcon offerId={slot.offerId} />
  }

  return (
    <QuestlineInPlayIcon
      data-testid='dynamic-in-play-icon-click-4'
      offerId={slot.offerId}
      slotType={slot.type as QuestlineIconSlotType}
      onClick={handleClick}
    />
  )
}
