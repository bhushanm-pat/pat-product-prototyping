/**
 * FigmaLotteryDialog - Themed Lottery Dialog Component
 *
 * Main dialog component that loads the lottery theme from ZIP and renders
 * the appropriate view based on the current lottery phase.
 *
 * Phase → Mode Mapping:
 * - countdown, approaching, imminent, cutoff → 'active'
 * - drawing → 'draw'
 * - results + won → 'win'
 * - results + lost/not_participated → 'fail'
 *
 * Animation:
 * Uses configurable reveal animations from the editor panel.
 * Each lottery component layer animates in sequence for a
 * "dialog being constructed" reveal effect.
 */

import type { AnimationType } from '@/app/animations/revealAnimations'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useFigmaDialogContainerSize, useFigmaZipAssets } from '@/app/components/dialogs/shared'
import { Modal, Text, Button } from '@/app/components/ui'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { useFireworkStore, type FireworkConfig } from '@/app/stores/features/useFireworkStore'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import {
  useUIState,
  usePendingDraw,
  usePeriodCountdown,
  useDrawViewingState,
  useLotteryActions,
  useLotteryDialogState,
  useTicketBalance,
  useLotteryStore,
} from '@/app/stores/features/useLotteryStore'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { DrawIconState, ExtractedLotteryAssets } from './lib/types'
import { extractLotteryZip, revokeLotteryAssetUrls } from './lib/utils/zipExtractor'
import { LotteryViewer } from './lib/components/LotteryViewer'
import { MOCK_AVAILABLE_PRIZES, MOCK_USER_WON_PRIZES } from '@/app/config/lottery'
import { coalesce } from '@/shared/utils/guards'
import { logger } from '@/shared/logger'
import {
  generateDrawTargetResult,
  getLotteryButtonText,
  getLotteryDisplayPrizeAmount,
  getLotteryDisplayTicketCounts,
  getLotterySecondaryPrizeText,
  getLotteryViewerMode,
  getLotteryViewerWinners,
} from './figmaLotteryDialogModel'

export interface FigmaLotteryDialogProps {
  /** Override isOpen from store */
  isOpen?: boolean
  /** Override onClose from store */
  onClose?: () => void
  /** Theme ZIP URL (defaults to /assets/lottery-theme.zip) */
  themeUrl?: string
  /** Animation type for dialog reveal */
  animationType?: AnimationType
  /** Replay trigger to force animation restart */
  replayTrigger?: number
}

/**
 * Renders the Figma Lottery Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FigmaLotteryDialog: React.FC<FigmaLotteryDialogProps> = ({
  isOpen: isOpenProp,
  onClose: onCloseProp,
  themeUrl = '/assets/lottery-theme.zip',
  animationType = 'none',
  replayTrigger = 0,
}) => {
  // Get dialog state from store (or use props)
  const dialogState = useLotteryDialogState()
  const isOpen = coalesce(isOpenProp, dialogState.isOpen)
  const onClose = coalesce(onCloseProp, dialogState.close)

  // Animation configuration
  const { getParameters } = useAnimationParametersActions()
  const animationConfig = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  // Get lottery state from store
  const uiState = useUIState()
  const pendingDraw = usePendingDraw()
  const countdownSeconds = usePeriodCountdown()
  const { isViewingDraw, animationPhase: drawAnimationPhase } = useDrawViewingState()
  const ticketBalance = useTicketBalance()
  const actions = useLotteryActions()
  const config = useLotteryStore((state) => state.config)
  const navigate = useNavigate()

  // Get result type from pending draw
  const resultType = pendingDraw?.result.type

  // Local state
  const [isDrawAnimating, setIsDrawAnimating] = useState(false)

  // Refs for cleanup and race condition prevention
  const previousPhaseRef = useRef<string | undefined>(undefined)
  const randomResultRef = useRef<DrawIconState[] | null>(null)
  const { scheduleTimeout: scheduleAnimationDelay, clearTimeouts: clearAnimationDelayTimers } = useTimeoutRegistry()
  const { scheduleTimeout: scheduleTransitionDelay, clearTimeouts: clearTransitionDelayTimers } = useTimeoutRegistry()

  const { ref: containerRef, size: containerSize } = useFigmaDialogContainerSize(isOpen ?? false)

  const logLotteryThemeLoadError = useCallback((err: unknown) => {
    logger.warn('Lottery theme load failed:', err)
  }, [])

  const { assets, isLoading, error, retry } = useFigmaZipAssets<ExtractedLotteryAssets>({
    isOpen: isOpen ?? false,
    sourceUrl: themeUrl,
    fileName: 'lottery-theme.zip',
    extract: extractLotteryZip,
    revoke: revokeLotteryAssetUrls,
    fetchErrorMessage: `Failed to fetch ${themeUrl}`,
    unknownErrorMessage: 'Failed to load lottery theme',
    onError: logLotteryThemeLoadError,
  })

  // Determine current mode
  const mode = useMemo(() => {
    return getLotteryViewerMode(isViewingDraw, drawAnimationPhase, resultType)
  }, [isViewingDraw, drawAnimationPhase, resultType])

  // Automatically start viewing draw if dialog is open and a draw becomes available
  useEffect(() => {
    if (isOpen && pendingDraw && !isViewingDraw) {
      actions.startViewingDraw()
    }
  }, [isOpen, pendingDraw, isViewingDraw, actions])

  // Map winners
  const winners = useMemo(() => {
    return getLotteryViewerWinners(pendingDraw?.winners)
  }, [pendingDraw?.winners])

  // Generate draw target result (stable - only regenerate when result changes)
  const drawTargetResult = useMemo(() => {
    const result = pendingDraw?.result
    if (result?.type === 'won' && 'position' in result) {
      // Clear cached random result when we have a win
      randomResultRef.current = null
      return generateDrawTargetResult('won', result.position)
    }

    // For non-win results, generate once and cache
    if (!randomResultRef.current) {
      randomResultRef.current = generateDrawTargetResult(result?.type, undefined)
    }
    return randomResultRef.current
  }, [pendingDraw?.result])

  // Compute display prize amount based on mode (GC - main currency)
  // - win: user's actual win amount
  // - fail: 0 (they didn't win)
  // - active/draw: prize pool (what they could win)
  const displayPrizeAmount = useMemo(() => {
    return getLotteryDisplayPrizeAmount({ defaultPrizePool: config.defaultPrizePool, mode, pendingDraw })
  }, [mode, pendingDraw, config.defaultPrizePool])

  // Compute secondary prize text (SC + Free Spins)
  const prize2Text = useMemo(() => {
    const scAmount = pendingDraw?.scPrizePool ?? config.scPrizePool
    const freeSpins = pendingDraw?.freeSpinsPerWinner ?? config.freeSpinsPerWinner
    return getLotterySecondaryPrizeText({ mode, scPrizePool: scAmount, freeSpinsPerWinner: freeSpins })
  }, [mode, pendingDraw?.scPrizePool, pendingDraw?.freeSpinsPerWinner, config.scPrizePool, config.freeSpinsPerWinner])

  // Compute display ticket counts based on mode
  // When viewing a draw (draw/win/fail modes), show the historical ticket counts
  // from the pending draw (the tickets that were used in this draw).
  // When in active mode, show the current ticket balance (for the new qualification period).
  const displayTicketCounts = useMemo(() => {
    return getLotteryDisplayTicketCounts({ mode, pendingDraw, ticketBalance })
  }, [mode, pendingDraw, ticketBalance])

  // Start draw animation when entering animating phase (with 2-second delay)
  useEffect(() => {
    const isAnimating = isViewingDraw && drawAnimationPhase === 'animating'
    const wasAnimating = previousPhaseRef.current === 'animating'

    // Only start local animation when transitioning TO animating phase
    if (isAnimating && !wasAnimating) {
      // Clear cached random result so next draw gets fresh values
      randomResultRef.current = null

      clearAnimationDelayTimers()
      scheduleAnimationDelay(() => {
        setIsDrawAnimating(true)
      }, 2000)
    }

    // Reset animation if moved past animating without completing
    if (wasAnimating && !isAnimating) {
      clearAnimationDelayTimers()
      setIsDrawAnimating(false)
    }

    previousPhaseRef.current = isAnimating ? 'animating' : drawAnimationPhase
  }, [isViewingDraw, drawAnimationPhase, clearAnimationDelayTimers, scheduleAnimationDelay])

  // Retry loading the theme
  const handleRetry = useCallback(() => {
    retry()
  }, [retry])

  // Firework store for win celebration
  const triggerFirework = useFireworkStore((state) => state.trigger)

  // Handle draw animation complete - trigger firework if won, then wait 2 seconds and transition to results
  const handleDrawAnimationComplete = useCallback(() => {
    setIsDrawAnimating(false)

    // Trigger firework immediately when reels stop if user won
    if (pendingDraw?.result.type === 'won') {
      // Apply lottery win preset as per-trigger overrides so the persistent
      // firework config (and demo-ui editor settings) are never mutated.
      const overrides: Partial<FireworkConfig> = {
        burstCount: 5,
        particlesPerBurst: 50,
        spreadWidth: 250,
        spreadHeight: 200,
        duration: 1.5,
        gravityDistance: 100,
        // Use themed particle images if available, otherwise fall back to CSS dots
        ...(assets?.particleImages && assets.particleImages.length > 0
          ? { particleType: 'images', particleImages: assets.particleImages }
          : { particleType: 'dots' }),
      }

      triggerFirework(overrides)
    }

    clearTransitionDelayTimers()
    scheduleTransitionDelay(() => {
      // skipAnimation will generate winners and call completeDraw to transition to results
      actions.skipAnimation()
    }, 2000)
  }, [actions, assets, pendingDraw, triggerFirework, clearTransitionDelayTimers, scheduleTransitionDelay])

  // Handle button click
  const handleButtonClick = useCallback(() => {
    switch (mode) {
      case 'active':
        // Navigate to game page
        onClose?.()
        void navigate('/game')
        break
      case 'win':
        // Bank the reward, then claim it so the store credits GC/SC/free spins correctly.
        actions.finishViewingDraw()
        actions.claimReward()
        onClose?.()
        break
      case 'fail':
        // Finish viewing draw, close, and navigate to game page
        actions.finishViewingDraw()
        onClose?.()
        void navigate('/game')
        break
    }
  }, [mode, onClose, actions, navigate])

  // Handle countdown completing (period boundary reached)
  const handleCountdownComplete = useCallback(() => {
    // When countdown reaches zero, trigger period end
    // This will generate a draw result and switch to draw_available state
    if (uiState === 'collecting') {
      actions.triggerImmediatePeriodEnd()
    }
  }, [uiState, actions])

  // Calculate scaled dimensions based on theme
  return (
    <Modal
      isOpen={isOpen ?? false}
      onClose={onClose ?? (() => {})}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='p-0 bg-transparent overflow-visible flex items-center justify-center'>
        <div ref={containerRef} className='w-full h-full min-h-[300px]'>
          {isLoading && (
            <div className='flex flex-col items-center gap-4'>
              <div className='animate-spin w-8 h-8 border-4 border-[var(--color-base-100)] border-t-transparent rounded-full' />
              <Text className='text-[var(--color-base-100)]'>Loading lottery theme...</Text>
            </div>
          )}
          {error && (
            <div className='flex flex-col items-center gap-4 p-6 bg-[color-mix(in_oklch,var(--color-base-0)_50%,transparent)] rounded-lg'>
              <Text className='text-[var(--color-error)]'>Failed to load lottery theme</Text>
              <Text className='text-[var(--color-base-70)] text-sm'>{error}</Text>
              <Button data-testid='figma-lottery-dialog-retry' variant='cta' onClick={handleRetry}>
                Try Again
              </Button>
            </div>
          )}

          {assets && (
            <LotteryViewer
              key={`${animationType}-${String(replayTrigger)}-lottery`}
              lotteryData={assets.lotteryData}
              assets={assets}
              displayWidth={containerSize?.width ?? assets.lotteryData.frameSize.w}
              displayHeight={containerSize?.height ?? assets.lotteryData.frameSize.h}
              mode={mode}
              countdownSeconds={countdownSeconds}
              ticketCount={displayTicketCounts.regularTickets}
              goldenTicketCount={displayTicketCounts.goldenTickets}
              ticketProgress={coalesce(ticketBalance.progressToNextTicket, 0)}
              goldenTicketProgress={coalesce(ticketBalance.goldenProgress, 0)}
              ticketsPerGolden={config.ticketsPerGolden}
              prizeAmount={displayPrizeAmount}
              prizeCurrency={pendingDraw?.currency ?? 'GC'}
              prize2Text={prize2Text}
              winners={winners}
              buttonText={getLotteryButtonText(mode)}
              buttonDisabled={false}
              isDrawAnimating={isDrawAnimating}
              drawTargetResult={drawTargetResult}
              isLoseResult={resultType === 'won'}
              onButtonClick={handleButtonClick}
              onClose={onClose}
              onDrawAnimationComplete={handleDrawAnimationComplete}
              onCountdownComplete={handleCountdownComplete}
              animationConfig={animationConfig}
              availablePrizes={MOCK_AVAILABLE_PRIZES}
              userWonPrizes={MOCK_USER_WON_PRIZES}
            />
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}

export default FigmaLotteryDialog
