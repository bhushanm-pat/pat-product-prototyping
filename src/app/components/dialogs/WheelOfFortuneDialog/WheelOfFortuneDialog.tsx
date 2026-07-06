/**
 * WheelOfFortuneDialog Component - Production-faithful implementation
 *
 * The main dialog for the Wheel of Fortune mini-game.
 * Uses canvas-based wheel ported from @patrianna-ui-external/wheel-of-fortune.
 *
 * Flow:
 * 1. Dialog opens showing wheel with "SPIN" button in center
 * 2. User clicks the canvas button to start spin
 * 3. Wheel spins to winningItemIndex with realistic animation
 * 4. Prize is displayed with production-faithful RewardContent view
 * 5. User clicks "Claim" to close
 */

import { useState, useCallback, useMemo, useEffect } from 'react'
import { m, LazyMotion, domAnimation } from 'motion/react'
import { Modal, Text } from '@/app/components/ui'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import { Wheel } from './Wheel'
import { ResultOverlay } from './ResultOverlay'
import type { RandomReward, PrizeTableItem } from '@/app/types/random-reward'
import { getPrizeTableItemByWinningIndex } from '@/app/types/random-reward'
import { getWheelTheme } from '@/app/data/wheelThemes'
import { useBrandId } from '@/app/brands'
import type { AnimationType } from '@/app/animations/revealAnimations'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { useImageLoader } from '@/app/hooks/useImageLoader'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { getWheelOfFortunePrizeIcons, getWheelOfFortuneSegmentData } from './WheelOfFortuneDialog.model'

export interface WheelOfFortuneDialogProps {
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
  /** Terms and conditions URL */
  termsUrl?: string
}

import { sx } from '@/shared/utils/sx'

/**
 * Renders the Wheel Of Fortune Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function WheelOfFortuneDialog({
  isOpen,
  reward,
  onClose,
  onSpinStart,
  onComplete,
  animationType = 'none',
  termsUrl,
}: WheelOfFortuneDialogProps) {
  const { getParameters } = useAnimationParametersActions()
  const brandId = useBrandId()

  // Spin state
  const [hasSpun, setHasSpun] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const { clearTimeouts: clearResultTimeout, scheduleTimeout: scheduleResultTimeout } = useTimeoutRegistry()

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setHasSpun(false)
      setShowResult(false)
    }
    return () => {
      clearResultTimeout()
    }
  }, [isOpen, clearResultTimeout])

  // Convert prize table to wheel segment data
  const wheelData = useMemo(() => getWheelOfFortuneSegmentData(reward.prizeTable), [reward.prizeTable])

  // Get brand-aware theme configuration for the wheel
  const themeConfig = useMemo(() => getWheelTheme(reward.theme, brandId), [reward.theme, brandId])

  // Load wheel icons (converts { src } to { image: HTMLImageElement })
  const { configMap: loadedIcons, loaded: iconsLoaded } = useImageLoader(themeConfig.wheelIcons)

  // Get the won prize (known upfront from backend)
  const wonPrize = useMemo(
    () => getPrizeTableItemByWinningIndex(reward.prizeTable, reward.winningItemIndex),
    [reward.prizeTable, reward.winningItemIndex],
  )

  // Animation config
  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  // Handle spin animation complete (called by canvas wheel)
  const handleAnimationEnd = useCallback(() => {
    setHasSpun(true)
    clearResultTimeout()
    // Show result view after a brief delay (matches production: 500ms)
    scheduleResultTimeout(() => {
      setShowResult(true)
    }, 500)
  }, [clearResultTimeout, scheduleResultTimeout])

  // Handle claim button click
  const handleClaim = useCallback(() => {
    if (wonPrize) {
      onComplete(wonPrize)
    }
    onClose()
  }, [wonPrize, onComplete, onClose])

  // Handle close
  const handleClose = useCallback(() => {
    // Allow closing even before spin
    onClose()
  }, [onClose])

  // Prize icons for ResultOverlay
  const prizeIcons = useMemo(() => getWheelOfFortunePrizeIcons(brandId), [brandId])

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={!hasSpun}
      closeOnEscape={true}
      backdropClassName='!bg-[var(--color-random-reward-backdrop)]'
    >
      {/* Production uses 100vw on mobile, but we're in a container-based mock so use 100% */}
      <Modal.Content className='!p-0 overflow-visible !bg-transparent !shadow-none !border-none w-full max-h-full overflow-y-auto scrollbar-hide'>
        <LazyMotion features={domAnimation}>
          {/* Production: randomRewardDialogRoot - normal flow, text-center, not flexbox */}
          <PopupRevealStagger
            data-testid='wheel-of-fortune-dialog'
            variants={animation.containerVariants}
            className='relative w-full text-center'
          >
            <m.button
              data-testid='wheel-of-fortune-dialog-close'
              type='button'
              className='absolute end-0 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] shadow-[var(--shadow-card)] transition-colors hover:text-[var(--color-text-primary)]'
              aria-label='Close modal'
              variants={animation.layer1Variants}
              onClick={handleClose}
            >
              <BrandDialogIcon type='close' size={17} />
            </m.button>

            {/* Header - Production: .randomRewardDialogImageTitle { display: block; margin: 0 auto 16px; } */}
            <Modal.Header>
              <m.div variants={animation.layer1Variants}>
                {themeConfig.titleImage ? (
                  <img src={themeConfig.titleImage} alt={reward.displayName} className='block mx-auto mb-4' />
                ) : (
                  <div className='text-center mb-4'>
                    <Text variant='h2' weight='bold' className='text-[var(--color-primary)]'>
                      {reward.displayName}
                    </Text>
                    {reward.displayTagline && (
                      <Text variant='body' className='text-[var(--text-secondary)] mt-1'>
                        {reward.displayTagline}
                      </Text>
                    )}
                  </div>
                )}
              </m.div>
            </Modal.Header>

            {/* Wheel Container - Production: position: relative for ResultOverlay to position inside */}
            <m.div
              variants={animation.layer2Variants}
              style={sx({
                position: 'relative',
                width: '100%',
                aspectRatio: '1 / 1',
                backgroundImage: themeConfig.wheelContainerBg ? `url(${themeConfig.wheelContainerBg})` : undefined,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
              })}
            >
              {/* Production: & > * { width: 90%; } - wheel takes 90% of container */}
              <div style={sx({ width: '90%', margin: '0 auto', height: '100%' })}>
                {iconsLoaded ? (
                  <Wheel
                    wheelData={wheelData}
                    winIndex={reward.winningItemIndex}
                    adaptiveWheel={false}
                    palette={themeConfig.wheelTheme}
                    config={themeConfig.wheelConfig}
                    icons={loadedIcons}
                    onSpinStart={onSpinStart}
                    onAnimationEnd={handleAnimationEnd}
                    wheelContainerProps={{
                      className: 'w-full',
                    }}
                  />
                ) : (
                  <div className='w-full flex items-center justify-center' style={sx({ aspectRatio: '320 / 350' })}>
                    <div className='animate-pulse text-[var(--text-tertiary)]'>Loading...</div>
                  </div>
                )}
              </div>

              {/* Result Overlay - Positioned INSIDE wheel container at bottom (production-faithful) */}
              {wonPrize && showResult && (
                <ResultOverlay prize={wonPrize} prizeIcons={prizeIcons} onClaim={handleClaim} onClose={handleClose} />
              )}
            </m.div>

            {/* Terms Link - Production: at bottom */}
            {termsUrl && (
              <Modal.Footer>
                <m.div variants={animation.layer2Variants} className='mt-4 pb-4'>
                  <m.button
                    data-testid='wheel-of-fortune-dialog-open'
                    type='button'
                    className='text-[12px] font-medium text-[var(--text-tertiary)] underline hover:text-[var(--text-primary)] transition-colors py-2 px-2'
                    onClick={() => window.open(termsUrl, '_blank', 'noopener,noreferrer')}
                  >
                    Terms & Conditions
                  </m.button>
                </m.div>
              </Modal.Footer>
            )}
          </PopupRevealStagger>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}

export default WheelOfFortuneDialog
