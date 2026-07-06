/**
 * FigmaChainOfferDialog
 *
 * Main dialog wrapper for Figma-themed chain offers.
 * Loads the active brand's Figma theme ZIP and renders the ChainOfferViewer.
 */

import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useBrandId } from '@/app/brands'
import { useFigmaDialogContainerSize, useFigmaZipAssets } from '@/app/components/dialogs/shared'
import { Modal, Text } from '@/app/components/ui'
import { useChainOfferViewModel, useChainOfferConfig } from '@/app/chainoffer-simulator'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { AnimationType } from '@/app/types/animationParameters'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ChainOfferViewer } from './lib/components/ChainOfferViewer'
import type { ExtractedChainOfferAssets, OfferState } from './lib/types'
import { extractChainOfferZip, revokeChainOfferAssets } from './lib/utils/zipExtractor'
import { generateRandomRewards, getAvailableSlotCounts, type RewardAssignments } from './lib/utils/rewardPreview'
import { useFigmaChainOfferDisplayStore } from '@/app/stores/offers/useFigmaChainOfferDisplayStore'
import { logger } from '@/shared/logger'

const CLASSIC_THEME_ZIP_URL = '/assets/chain-offer-theme.zip'
const DYNAMIC_THEME_ZIP_URL = '/assets/chain-offer-theme-dynamic.zip'
const JACKPOTA_CLASSIC_THEME_ZIP_URL = '/assets/chain-offer-theme-jackpota.zip'

export interface FigmaChainOfferDialogProps {
  isOpen: boolean
  onClose: () => void
  animationType?: AnimationType
  replayTrigger?: number
  /** Optional chain offer ID for live data from registry */
  chainOfferId?: string | null
}

/**
 * Hook to get live offer states from the simulator, mapped to Figma asset keys.
 * Returns null if no active chain offer.
 */
function useLiveFigmaOfferStates(chainOfferId: string | null): Record<string, OfferState> | null {
  const viewModel = useChainOfferViewModel(chainOfferId)

  return useMemo(() => {
    if (!viewModel.isActive) {
      return null
    }

    // Map simulator item statuses to Figma offer states
    const offerStates: Record<string, OfferState> = {}
    viewModel.items.forEach((item, index) => {
      // Use offer1, offer2, etc. as keys (matching Figma export convention)
      const offerKey = `offer${String(index + 1)}`
      // Map our status to Figma's state naming
      switch (item.status) {
        case 'LOCKED':
          offerStates[offerKey] = 'Locked'
          break
        case 'UNLOCKED':
          offerStates[offerKey] = 'Unlocked'
          break
        case 'CLAIMED':
          offerStates[offerKey] = 'Claimed'
          break
      }
    })

    return offerStates
  }, [viewModel])
}

/**
 * Renders the Figma Chain Offer Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FigmaChainOfferDialog: React.FC<FigmaChainOfferDialogProps> = ({
  isOpen,
  onClose,
  animationType = 'spring-physics',
  replayTrigger = 0,
  chainOfferId = null,
}) => {
  const { ref: containerRef, size: containerSize } = useFigmaDialogContainerSize(isOpen)

  const { getParameters } = useAnimationParametersActions()

  // Get live offer states from simulator (if active chain offer)
  const liveOfferStates = useLiveFigmaOfferStates(chainOfferId)

  // Get timer target from chain offer for countdown
  const viewModel = useChainOfferViewModel(chainOfferId)
  const timerText = useCountdownTimer(viewModel.isActive ? viewModel.expiresAt : 0)
  const brandId = useBrandId()

  // Derive theme mode from the persisted offer config (source of truth on reload)
  const offerConfig = useChainOfferConfig(chainOfferId)
  const isDynamicTheme = offerConfig?.visualStyle === 'figma-dynamic'

  // Display settings from store
  const { showForeground, showRewards, slotCount, rerollTrigger, setThemeCapabilities, resetThemeCapabilities } =
    useFigmaChainOfferDisplayStore(
      useShallow((s) => ({
        showForeground: s.showForeground,
        showRewards: s.showRewards,
        slotCount: s.slotCount,
        rerollTrigger: s.rerollTrigger,
        setThemeCapabilities: s.setThemeCapabilities,
        resetThemeCapabilities: s.resetThemeCapabilities,
      })),
    )

  const themeZipUrl = isDynamicTheme
    ? DYNAMIC_THEME_ZIP_URL
    : brandId === 'jackpota'
      ? JACKPOTA_CLASSIC_THEME_ZIP_URL
      : CLASSIC_THEME_ZIP_URL

  const logThemeLoadError = useCallback((err: unknown) => {
    logger.warn('Theme load failed:', err)
  }, [])

  const {
    assets: extractedAssets,
    isLoading,
    error,
  } = useFigmaZipAssets<ExtractedChainOfferAssets>({
    isOpen,
    sourceUrl: themeZipUrl,
    fileName: 'theme.zip',
    extract: extractChainOfferZip,
    revoke: revokeChainOfferAssets,
    fetchErrorMessage: `Failed to fetch ${themeZipUrl}`,
    unknownErrorMessage: 'Failed to load theme',
    onError: logThemeLoadError,
  })

  // Reward assignments computed from extracted assets + store settings
  const [rewardAssignments, setRewardAssignments] = useState<RewardAssignments>({})

  const offers = useMemo(() => extractedAssets?.chainOfferData.offers ?? [], [extractedAssets])

  // Actual slot positions for selected variant
  const actualSlotPositions = useMemo(() => {
    if (offers.length === 0) return slotCount
    const slots = offers[0]?.rewardSlots
    if (!slots) return slotCount
    const positions = slots[String(slotCount)]
    return positions ? positions.length : slotCount
  }, [offers, slotCount])

  const rollRewards = useCallback(() => {
    const hasRewardData = offers.some((o) => o.rewardSlots && o.rewardTemplates)
    if (hasRewardData) {
      setRewardAssignments(generateRandomRewards(offers, actualSlotPositions))
    }
  }, [offers, actualSlotPositions])

  // Roll rewards when data changes or reroll is triggered
  useEffect(() => {
    rollRewards()
  }, [rollRewards, rerollTrigger])

  // Compute per-offer button labels: PURCHASE items show SC-derived price, FREE items show "CLAIM"
  const buttonLabels = useMemo(() => {
    if (!viewModel.isActive) return undefined
    const labels: Record<string, string> = {}
    viewModel.items.forEach((item, index) => {
      if (item.type !== 'PURCHASE') return
      const offerKey = `offer${String(index + 1)}`
      const offerRewards = rewardAssignments[offerKey]
      const scReward = offerRewards?.find((r) => r.type === 'sc')
      if (scReward?.amount != null) {
        // SC-to-price ratio 1.0–1.4, round to .99 ending
        const multiplier = 1.0 + (((scReward.amount * 7) % 5) / 10) * 0.8
        const raw = scReward.amount * multiplier
        const price = Math.max(0.99, Math.floor(raw) + 0.99)
        labels[offerKey] = `$${price.toFixed(2)}`
      } else {
        // No SC reward — use simulator price or default
        labels[offerKey] = item.price != null ? `$${item.price.toFixed(2)}` : '$4.99'
      }
    })
    return Object.keys(labels).length > 0 ? labels : undefined
  }, [viewModel, rewardAssignments])

  // Write theme capabilities to store when assets load
  useEffect(() => {
    if (extractedAssets) {
      const ofrs = extractedAssets.chainOfferData.offers
      setThemeCapabilities({
        hasForeground: ofrs.some((o) => o.foreground),
        hasRewardData: ofrs.some((o) => o.rewardSlots && o.rewardTemplates),
        availableSlotCounts: getAvailableSlotCounts(ofrs),
      })
    }
    return () => {
      resetThemeCapabilities()
    }
  }, [extractedAssets, setThemeCapabilities, resetThemeCapabilities])

  const animationConfig = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='p-0 bg-transparent overflow-visible flex items-center justify-center'>
        <div ref={containerRef} className='w-full h-full min-h-[300px]'>
          {isLoading && (
            <Text data-testid='figma-dialog-loading' className='text-[var(--color-base-100)] text-center'>
              Loading theme...
            </Text>
          )}
          {error && (
            <Text data-testid='figma-dialog-error' className='text-[var(--color-error)] text-center'>
              Error: {error}
            </Text>
          )}

          {extractedAssets && (
            <ChainOfferViewer
              key={`${animationType}-${String(replayTrigger)}-${liveOfferStates ? 'live' : 'demo'}`}
              chainOfferData={extractedAssets.chainOfferData}
              assets={extractedAssets}
              chainOfferWidth={
                containerSize != null && containerSize.width > 0
                  ? containerSize.width
                  : extractedAssets.chainOfferData.frameSize.width
              }
              chainOfferHeight={
                containerSize != null && containerSize.height > 0
                  ? containerSize.height
                  : extractedAssets.chainOfferData.frameSize.height
              }
              animationConfig={animationConfig}
              onClose={onClose}
              timerText={timerText}
              externalOfferStates={liveOfferStates ?? undefined}
              showForeground={showForeground}
              showRewards={showRewards}
              slotCount={slotCount}
              rewardAssignments={rewardAssignments}
              externalButtonLabels={buttonLabels}
            />
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}
