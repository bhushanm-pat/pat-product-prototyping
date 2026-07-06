/**
 * FigmaWheelDialog Component
 *
 * Main dialog for Figma-themed wheel of fortune.
 * Loads theme from wheel-theme.zip and orchestrates:
 * 1. Wheel display with themed visuals
 * 2. Spin animation
 * 3. Result popup with themed styling
 *
 * Flow:
 * 1. Dialog opens, loads wheel-theme.zip
 * 2. WheelViewer displays with SPIN button
 * 3. User clicks SPIN, wheel animates
 * 4. After spin completes, ResultViewer shows
 * 5. User clicks COLLECT/CLOSE, dialog closes
 *
 * Animation:
 * Uses configurable reveal animations from the editor panel.
 * Each wheel component layer animates in sequence for a
 * "wheel being constructed" reveal effect.
 */

import type { AnimationType } from '@/app/animations/revealAnimations'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useFigmaDialogContainerSize, useFigmaZipAssets } from '@/app/components/dialogs/shared'
import { Modal, Text } from '@/app/components/ui'
import { useAnimationTypeParameters } from '@/app/stores/core/useAnimationParametersStore'
import type { PrizeTableItem, RandomReward } from '@/app/types/random-reward'
import { getPrizeTableItemByWinningIndex, getPrizeTableItemsByRank } from '@/app/types/random-reward'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { ResultViewer, WheelViewer, extractWheelZip, revokeAssetUrls, type ExtractedAssets } from './lib'
import { logger } from '@/shared/logger'
import { getPurchaseOfferDiscountPercent, getResultViewMode, prizeToRewardRows } from './figmaWheelDialogModel'

export interface FigmaWheelDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** The random reward data */
  reward: RandomReward
  /** Callback when dialog closes */
  onClose: () => void
  /** Callback when spin starts */
  onSpinStart?: () => void
  /** Callback when spin completes and prize is claimed */
  onComplete: (wonPrize: PrizeTableItem) => void
  /** Animation type for dialog reveal */
  animationType?: AnimationType
  /** Replay trigger to force animation restart */
  replayTrigger?: number
}

/**
 * Renders the Figma Wheel Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FigmaWheelDialog: React.FC<FigmaWheelDialogProps> = ({
  isOpen,
  reward,
  onClose,
  onSpinStart,
  onComplete,
  animationType = 'none',
  replayTrigger = 0,
}) => {
  // State
  const [showResult, setShowResult] = useState(false)
  const [hasSpun, setHasSpun] = useState(false)
  const { scheduleTimeout: scheduleResultTimeout, clearTimeouts: clearResultTimeouts } = useTimeoutRegistry()

  const { ref: containerRef, size: containerSize } = useFigmaDialogContainerSize(isOpen)

  const logThemeLoadError = useCallback((err: unknown) => {
    logger.warn('Theme load failed:', err)
  }, [])

  const {
    assets: extractedAssets,
    isLoading,
    error,
  } = useFigmaZipAssets<ExtractedAssets>({
    isOpen,
    sourceUrl: '/assets/wheel-theme.zip',
    fileName: 'wheel-theme.zip',
    extract: extractWheelZip,
    revoke: revokeAssetUrls,
    fetchErrorMessage: 'Failed to fetch wheel-theme.zip',
    unknownErrorMessage: 'Failed to load theme',
    onError: logThemeLoadError,
  })

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setShowResult(false)
      setHasSpun(false)
    }
    return clearResultTimeouts
  }, [isOpen, clearResultTimeouts])

  // Get animation parameters using the dedicated selector (stable reference)
  const animationParameters = useAnimationTypeParameters(animationType)

  // Animation config - applies configurable parameters from editor
  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    return applyAnimationParameters(baseAnimation, animationParameters)
  }, [animationType, animationParameters])

  const rankedPrizeItems = useMemo(() => getPrizeTableItemsByRank(reward.prizeTable), [reward.prizeTable])

  // Get won prize
  const wonPrize = useMemo(
    () => getPrizeTableItemByWinningIndex(reward.prizeTable, reward.winningItemIndex),
    [reward.prizeTable, reward.winningItemIndex],
  )

  // Determine result view mode and reward rows
  const resultViewMode = useMemo(() => (wonPrize ? getResultViewMode(wonPrize) : 'No Win'), [wonPrize])
  const rewardRows = useMemo(() => (wonPrize ? prizeToRewardRows(wonPrize) : []), [wonPrize])

  // Get discount percent for purchase offers
  const discountPercent = useMemo(() => {
    return getPurchaseOfferDiscountPercent(wonPrize)
  }, [wonPrize])

  // Handle spin complete
  const handleSpinComplete = useCallback(() => {
    setHasSpun(true)

    clearResultTimeouts()
    scheduleResultTimeout(() => {
      setShowResult(true)
    }, 500)
  }, [clearResultTimeouts, scheduleResultTimeout])

  // Handle claim/close
  const handleClaim = useCallback(() => {
    if (wonPrize) {
      onComplete(wonPrize)
    }
    onClose()
  }, [wonPrize, onComplete, onClose])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={!hasSpun}
      closeOnBackdropClick={!hasSpun}
      closeOnEscape={!hasSpun}
      backdropClassName='!bg-[var(--color-random-reward-backdrop)]'
    >
      <Modal.Content className='!p-0 overflow-visible !bg-transparent !shadow-none !border-none w-full max-h-full overflow-y-auto'>
        <div ref={containerRef} className='relative w-full min-h-[300px] flex flex-col items-center'>
          {/* Loading State */}
          {isLoading && (
            <div className='flex items-center justify-center h-64'>
              <Text className='text-[var(--color-base-100)]'>Loading wheel theme...</Text>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className='flex items-center justify-center h-64'>
              <Text className='text-[var(--color-error)]'>Error: {error}</Text>
            </div>
          )}

          {/* Wheel View */}
          {extractedAssets && !showResult && (
            <WheelViewer
              key={`${animationType}-${String(replayTrigger)}-wheel`}
              assets={extractedAssets}
              wheelWidth={containerSize?.width ?? extractedAssets.wheelData.frameSize.width}
              wheelHeight={containerSize?.height ?? extractedAssets.wheelData.frameSize.height}
              segmentCount={rankedPrizeItems.length}
              prizeItems={rankedPrizeItems}
              winningSegmentIndex={reward.winningItemIndex}
              onSpinStart={onSpinStart}
              onSpinComplete={handleSpinComplete}
              animation={animation}
            />
          )}

          {/* Result View */}
          {extractedAssets && showResult && (
            <ResultViewer
              assets={extractedAssets}
              wheelWidth={containerSize?.width ?? extractedAssets.wheelData.frameSize.width}
              wheelHeight={containerSize?.height ?? extractedAssets.wheelData.frameSize.height}
              viewMode={resultViewMode}
              rewardRows={rewardRows}
              onButtonClick={handleClaim}
              discountPercent={discountPercent}
            />
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}

export default FigmaWheelDialog
