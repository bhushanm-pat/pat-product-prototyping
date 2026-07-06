/**
 * DynamicFeatureIcon
 *
 * Renders a feature icon from an icon slot using data from the offer registry.
 * Uses ID-aware selectors to get offer state and displays appropriately.
 *
 * Production behavior (from semantic search analysis):
 * - Questline icons stay visible even when expired (with proper status indication)
 * - Chain offer icons hide when timer expires
 * - Random reward icons hide when claimed or expired
 * - Timer shows based on entry status:
 *   - 'unclaimed' → "CLAIM" button
 *   - 'completed' → "Claimed" (disabled/greyed)
 *   - 'in_progress' → Countdown timer
 *   - 'expired' → Disabled timer (no text, greyed out)
 */

import { useChainOfferConfig, useChainOfferIconInfo } from '@/app/chainoffer-simulator/stores/useChainOfferSelectors'
import { useQuestlineIconInfo } from '@/app/questline-simulator/stores/useQuestlineSelectors'
import { useRandomRewardIconInfo, useRandomReward } from '@/app/randomreward-simulator'
import { useQuestline, getQuestlineEntryStatus } from '@/app/questline-simulator'
import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'
import {
  getQuestlineIconAlt,
  getQuestlineIconLabel,
  getQuestlineTimerDisplay,
  getSelectableOfferFromIconSlot,
  type QuestlineIconSlotType,
} from '@/app/hooks/iconSlotPresentation'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import { useRandomRewardActions as useNewWheelActions } from '@/app/stores/features/useRandomRewardStore'
import type { IconSlot } from '@/app/hooks/useIconSlots'
import { openSimulatorRandomRewardWheel } from '@/app/randomreward-simulator/randomRewardDialogAdapter'
import { HomeFeatureIcon } from '../lobby/HomeFeatureIcon'
import { LotteryFeatureIcon } from './LotteryFeatureIcon'
import { getFeatureIconSrc } from './featureIconAssets'
import { useBrand } from '@/app/brands'

// =============================================================================
// INNER COMPONENTS
// =============================================================================

interface ChainOfferIconContentProps {
  offerId: string
  onClick: () => void
}

/**
 * Chain Offer Icon
 *
 * Production behavior:
 * - Shows icon + timer
 * - NO progress bar (that's questline-only)
 * - NO claim button (that's questline-only)
 * - Hides when timer expires
 */
function ChainOfferIconContent({ offerId, onClick }: ChainOfferIconContentProps) {
  const info = useChainOfferIconInfo(offerId)
  const config = useChainOfferConfig(offerId)
  const timerText = useCountdownTimer(info.expiresAt)
  const brand = useBrand()

  // Chain offers hide when expired (matches production)
  if (!info.isActive || info.isExpired || info.isCompleted) {
    return null
  }

  return (
    <HomeFeatureIcon
      data-testid={`feature-icon-chain-offer-${offerId}`}
      imageSrc={getFeatureIconSrc(brand.id, 'chainOffer')}
      imageAlt='Chain Offer'
      // Offer name, not the feature-type label: several chain offers can run
      // at once and identical labels read as duplicated icons.
      label={config?.displayName ?? 'Chain Offer'}
      onClick={onClick}
      timerText={timerText}
    />
  )
}

/**
 * Figma Chain Offer Icon
 *
 * Same behavior as normal chain offer but uses figma-themed icon.
 */
function FigmaChainOfferIconContent({ offerId, onClick }: ChainOfferIconContentProps) {
  const info = useChainOfferIconInfo(offerId)
  const config = useChainOfferConfig(offerId)
  const timerText = useCountdownTimer(info.expiresAt)
  const brand = useBrand()

  // Chain offers hide when expired (matches production)
  if (!info.isActive || info.isExpired || info.isCompleted) {
    return null
  }

  return (
    <HomeFeatureIcon
      data-testid={`feature-icon-figma-chain-offer-${offerId}`}
      imageSrc={getFeatureIconSrc(brand.id, 'figmaChainOffer')}
      imageAlt='Figma Chain Offer'
      label={config?.displayName ?? 'Chain Offer'}
      onClick={onClick}
      timerText={timerText}
    />
  )
}

interface QuestlineIconContentProps {
  offerId: string
  slotType: QuestlineIconSlotType
  onClick: () => void
}

/**
 * Questline Icon
 *
 * Production behavior:
 * - Shows icon + progress bar + timer/label
 * - Timer/label depends on entry status
 * - Stays visible even when expired (with status indication)
 */
function QuestlineIconContent({ offerId, slotType, onClick }: QuestlineIconContentProps) {
  const info = useQuestlineIconInfo(offerId)
  const questline = useQuestline(offerId)
  const timerText = useCountdownTimer(info.timerTarget)
  const brand = useBrand()

  // Don't render if questline doesn't exist
  if (!info.isActive || !questline) {
    return null
  }

  // Calculate entry status to determine timer display
  const entryStatus = getQuestlineEntryStatus(questline)
  const display = getQuestlineTimerDisplay(entryStatus, timerText)

  return (
    <HomeFeatureIcon
      data-testid={`feature-icon-${slotType}-${offerId}`}
      imageSrc={getFeatureIconSrc(brand.id, slotType)}
      imageAlt={getQuestlineIconAlt(slotType)}
      label={getQuestlineIconLabel(slotType)}
      onClick={onClick}
      progress={info.progress}
      timerText={display.timerText}
      claimButtonText={display.claimButtonText}
    />
  )
}

// =============================================================================
// RANDOM REWARD ICON
// =============================================================================

interface RandomRewardIconContentProps {
  offerId: string
}

/**
 * Random Reward Icon
 *
 * Production behavior:
 * - Shows icon + timer
 * - NO progress bar
 * - NO claim button (claiming happens in the dialog)
 * - Hides when claimed or expired
 * - Clicking opens the wheel dialog directly
 */
function RandomRewardIconContent({ offerId }: RandomRewardIconContentProps) {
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
    <HomeFeatureIcon
      data-testid={`feature-icon-random-reward-${offerId}`}
      imageSrc={getFeatureIconSrc(brand.id, 'randomReward')}
      imageAlt='Random Reward'
      label='Wheel'
      onClick={handleClick}
      timerText={timerText}
    />
  )
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

interface DynamicFeatureIconProps {
  /** The icon slot to render */
  slot: IconSlot
}

/**
 * Dynamic feature icon that renders based on slot content.
 * Uses ID-aware selectors to display correct offer state.
 */
export function DynamicFeatureIcon({ slot }: DynamicFeatureIconProps) {
  const { selectOffer } = useSelectedOfferActions()

  // Lottery Check (Special case: offer is null)
  if (slot.type === 'lottery') {
    return <LotteryFeatureIcon />
  }

  // Empty slot renders nothing
  if (!slot.offerId || !slot.type || !slot.dialogType || !slot.offer) {
    return null
  }

  const selectedOffer = getSelectableOfferFromIconSlot(slot)
  const handleClick = () => {
    if (selectedOffer === null) return

    // Chain offers and questlines use the shared offer selection
    selectOffer(selectedOffer.offerId, selectedOffer.offerType, selectedOffer.dialogType)
  }

  // Render based on offer type
  if (slot.offer.type === 'chainOffer') {
    // Check if this is a figma-themed chain offer
    if (slot.type === 'figmaChainOffer') {
      return (
        <FigmaChainOfferIconContent
          data-testid={`feature-icon-figma-chain-${slot.offerId}`}
          offerId={slot.offerId}
          onClick={handleClick}
        />
      )
    }
    return (
      <ChainOfferIconContent
        data-testid={`feature-icon-chain-${slot.offerId}`}
        offerId={slot.offerId}
        onClick={handleClick}
      />
    )
  }

  // Random rewards handle their own click logic internally
  if (slot.offer.type === 'randomReward') {
    return <RandomRewardIconContent offerId={slot.offerId} />
  }

  // Questline (simple, full, or figma)
  return (
    <QuestlineIconContent
      data-testid={`feature-icon-quest-${slot.offerId}`}
      offerId={slot.offerId}
      slotType={slot.type as QuestlineIconSlotType}
      onClick={handleClick}
    />
  )
}
