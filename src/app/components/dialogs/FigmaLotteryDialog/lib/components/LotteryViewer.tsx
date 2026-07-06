/**
 * LotteryViewer - Main Lottery Display Component
 *
 * Coordinator component that renders lottery content based on current mode.
 * Handles layout, scaling, and orchestrates rendering of all lottery components.
 *
 * Modes:
 * - active: Collecting tickets before draw (countdown, ticket panels, button)
 * - draw: Slot machine animation in progress
 * - win: User won - shows prize and winners list
 * - fail: User lost/didn't participate - shows next draw countdown and winners
 *
 * Architecture Pattern:
 * Follows the same "coordinator pattern" as QuestlineViewer - manages layout
 * and delegates specific rendering to specialized renderer components.
 *
 * Animation:
 * Uses configurable reveal animations from the editor panel.
 * Each lottery component layer animates in sequence for a
 * "dialog being constructed" reveal effect.
 */

import { usePopupContentRevealed, usePopupRevealVariants } from '@/app/animations/popupOpen/PopupRevealContext'
import type { RevealAnimation } from '@/app/animations/revealAnimations'
import { AnimatePresence, domAnimation, LazyMotion, m } from 'motion/react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DrawIconState, ExtractedLotteryAssets, LotteryExport, LotteryMode, LotteryPrize, Winner } from '../types'

import type { ButtonState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { coalesce } from '@/shared/utils/guards'
import { sx } from '@/shared/utils/sx'
import { ActiveModeRenderer } from './ActiveModeRenderer'
import { DrawModeRenderer } from './DrawModeRenderer'
import { FailModeRenderer } from './FailModeRenderer'
import { crossfadeVariants } from './lotteryAnimationVariants'
import type { ModeRendererProps } from './lotteryModeTypes'
import { LotteryHelpModal, LotteryIconButton } from './LotteryViewer.parts'
import {
  calculateLotteryScale,
  getLotteryPrizeText,
  getNextGoldenTicketText,
  getNextTicketText,
} from './lotteryViewerModel'
import { WinModeRenderer } from './WinModeRenderer'

/**
 * Props for the LotteryViewer component
 */
export interface LotteryViewerProps {
  /** Lottery export data from theme */
  lotteryData: LotteryExport
  /** Extracted assets including images */
  assets: ExtractedLotteryAssets
  /** Target display width */
  displayWidth: number
  /** Target display height */
  displayHeight: number
  /** Current lottery mode */
  mode: LotteryMode
  /** Countdown seconds remaining until draw */
  countdownSeconds: number
  /** Regular ticket count */
  ticketCount: number
  /** Golden ticket count */
  goldenTicketCount: number
  /** Progress to next regular ticket (0-1) */
  ticketProgress: number
  /** Progress to next golden ticket (0-1) */
  goldenTicketProgress: number
  /** Regular tickets needed for 1 golden ticket */
  ticketsPerGolden: number
  /** Prize pool amount */
  prizeAmount: number
  /** Prize currency (e.g., 'SC') */
  prizeCurrency: string
  /** Optional secondary prize text (for prize2 element) */
  prize2Text?: string
  /** Winners list (for win/fail modes) */
  winners: Winner[]
  /** Available prizes to display (for active/draw modes) */
  availablePrizes?: LotteryPrize[]
  /** Prizes the user won (for win mode) */
  userWonPrizes?: LotteryPrize[]
  /** Button text override */
  buttonText?: string
  /** Whether button is disabled */
  buttonDisabled?: boolean
  /** Whether slot animation is running */
  isDrawAnimating?: boolean
  /** Target result for slot machine */
  drawTargetResult?: DrawIconState[]
  /** Whether this is a losing result (enables stutter + shake animation) */
  isLoseResult?: boolean
  /** Callback when button is clicked */
  onButtonClick?: () => void
  /** Callback when close button is clicked */
  onClose?: () => void
  /** Callback when draw animation completes */
  onDrawAnimationComplete?: () => void
  /** Callback when countdown reaches zero (triggers draw) */
  onCountdownComplete?: () => void
  /** Animation configuration for reveal animation */
  animationConfig?: RevealAnimation
}

/**
 * LotteryViewer Component
 *
 * Coordinates the display of lottery content based on current mode.
 */
export const LotteryViewer: React.FC<LotteryViewerProps> = ({
  lotteryData,
  assets,
  displayWidth,
  displayHeight,
  mode,
  countdownSeconds,
  ticketCount,
  goldenTicketCount,
  ticketProgress,
  goldenTicketProgress,
  ticketsPerGolden,
  prizeAmount,
  prizeCurrency,
  prize2Text,
  winners,
  availablePrizes = [],
  userWonPrizes = [],
  buttonText = 'PLAY NOW',
  buttonDisabled = false,
  isDrawAnimating = false,
  drawTargetResult = ['default', 'default', 'default'],
  isLoseResult = false,
  onButtonClick,
  onClose,
  onDrawAnimationComplete,
  onCountdownComplete,
  animationConfig,
}) => {
  // Reveal gate: held back while a popup open animation is in flight
  const contentRevealed = usePopupContentRevealed()
  const gatedContainerVariants = usePopupRevealVariants(animationConfig?.containerVariants)

  // Button hover state
  const [buttonState, setButtonState] = useState<ButtonState>('default')
  const { scheduleTimeout: scheduleButtonResetTimeout, clearTimeouts: clearButtonResetTimeouts } = useTimeoutRegistry()

  // Shake animation state for lose feedback
  const [isShaking, setIsShaking] = useState(false)
  const { scheduleTimeout: scheduleShakeTimeout, clearTimeouts: clearShakeTimeouts } = useTimeoutRegistry()

  // Help modal state
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false)

  // Handle stutter animation complete (triggers shake)
  const handleStutterComplete = useCallback(() => {
    if (isLoseResult) {
      setIsShaking(true)
      clearShakeTimeouts()
      scheduleShakeTimeout(() => {
        setIsShaking(false)
      }, 400)
    }
  }, [isLoseResult, clearShakeTimeouts, scheduleShakeTimeout])

  // Track animation state to ensure reveal only plays once per animation config (ID)
  const lastSeenAnimationIdRef = useRef(animationConfig?.id)
  const hasPlayedForCurrentIdRef = useRef(false)

  if (lastSeenAnimationIdRef.current !== animationConfig?.id) {
    lastSeenAnimationIdRef.current = animationConfig?.id
    hasPlayedForCurrentIdRef.current = false
  }

  const effectiveAnimationConfig = animationConfig

  // Mark current animation ID as played after render
  useEffect(() => {
    hasPlayedForCurrentIdRef.current = true
  })

  // Get current mode data
  const modeData = lotteryData.modes[mode]
  const modeBounds = modeData.bounds

  // Calculate scale based on mode bounds
  const { scale, scaledWidth, scaledHeight } = useMemo(() => {
    const boundsW = coalesce(modeBounds.w, displayWidth)
    const boundsH = coalesce(modeBounds.h, displayHeight)
    return calculateLotteryScale({ width: boundsW, height: boundsH }, { width: displayWidth, height: displayHeight })
  }, [modeBounds.w, modeBounds.h, displayWidth, displayHeight])

  // Format prize text
  const prizeText = useMemo(() => {
    return getLotteryPrizeText(mode, prizeCurrency, prizeAmount)
  }, [mode, prizeCurrency, prizeAmount])

  // Format ticket progress texts
  const nextTicketText = useMemo(() => {
    return getNextTicketText(ticketProgress)
  }, [ticketProgress])

  const nextGoldenTicketText = useMemo(() => {
    return getNextGoldenTicketText(ticketCount, ticketsPerGolden)
  }, [ticketCount, ticketsPerGolden])

  // Button handlers
  const handleButtonMouseEnter = useCallback(() => {
    if (!buttonDisabled) setButtonState('hover')
  }, [buttonDisabled])

  const handleButtonMouseLeave = useCallback(() => {
    setButtonState(buttonDisabled ? 'disabled' : 'default')
  }, [buttonDisabled])

  const handleButtonClick = useCallback(() => {
    if (!buttonDisabled && onButtonClick) {
      setButtonState('active')
      onButtonClick()
      clearButtonResetTimeouts()
      scheduleButtonResetTimeout(() => {
        setButtonState('hover')
      }, 150)
    }
  }, [buttonDisabled, onButtonClick, clearButtonResetTimeouts, scheduleButtonResetTimeout])

  const effectiveButtonState = buttonDisabled ? 'disabled' : buttonState

  // Build shared props for mode renderers
  const modeRendererProps: ModeRendererProps = {
    lotteryData,
    assets,
    scale,
    hasPlayed: hasPlayedForCurrentIdRef.current,
    animationConfig: effectiveAnimationConfig,
    prizeText,
    prize2Text,
    ticketCount,
    goldenTicketCount,
    nextTicketText,
    nextGoldenTicketText,
    ticketProgress,
    goldenTicketProgress,
    countdownSeconds,
    onCountdownComplete,
    availablePrizes,
    userWonPrizes,
    winners,
    buttonText,
    effectiveButtonState,
    onButtonMouseEnter: handleButtonMouseEnter,
    onButtonMouseLeave: handleButtonMouseLeave,
    onButtonClick: handleButtonClick,
    isDrawAnimating,
    drawTargetResult,
    isLoseResult,
    isShaking,
    onDrawAnimationComplete,
    onStutterComplete: handleStutterComplete,
  }

  // Select mode renderer
  const renderMode = () => {
    switch (mode) {
      case 'active':
        return <ActiveModeRenderer {...modeRendererProps} />
      case 'draw':
        return <DrawModeRenderer {...modeRendererProps} />
      case 'win':
        return <WinModeRenderer {...modeRendererProps} />
      case 'fail':
        return <FailModeRenderer {...modeRendererProps} />
      default:
        return <ActiveModeRenderer {...modeRendererProps} />
    }
  }

  return (
    <LazyMotion features={domAnimation}>
      <div
        className='lottery-viewer-wrapper'
        style={sx({
          position: 'relative',
          width: scaledWidth,
          height: scaledHeight,
        })}
        role='region'
        aria-label='Lottery game interface'
      >
        <m.div
          key={animationConfig?.id ?? 'default-animation'}
          data-testid='lottery-viewer'
          className='lottery-viewer-canvas'
          style={sx({
            position: 'relative',
            width: scaledWidth,
            height: scaledHeight,
            overflow: 'visible',
          })}
          initial='hidden'
          animate={contentRevealed ? 'visible' : 'hidden'}
          variants={gatedContainerVariants}
        >
          {onClose ? (
            <LotteryIconButton
              ariaLabel='Close lottery'
              iconUrl={assets.closeIcon}
              imageAlt='Close'
              meta={lotteryData.meta?.close}
              onClick={onClose}
              position={modeData.close}
              scale={scale}
              data-testid='lottery-viewer-close-lottery'
            />
          ) : null}
          <LotteryIconButton
            ariaLabel='Help'
            iconUrl={assets.helpIcon}
            imageAlt='Help'
            meta={lotteryData.meta?.help}
            onClick={() => {
              setIsHelpModalOpen(true)
            }}
            position={modeData.help}
            scale={scale}
            data-testid='lottery-viewer-is-help-modal-open'
          />

          {/* Mode content with cross-fade transition */}
          <AnimatePresence mode='popLayout'>
            <m.div
              key={mode}
              variants={crossfadeVariants}
              initial='hidden'
              animate={contentRevealed ? 'visible' : 'hidden'}
              exit='exit'
              transition={{ duration: 0.5 }}
              style={sx({
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
              })}
            >
              {renderMode()}
            </m.div>
          </AnimatePresence>
        </m.div>
      </div>

      {isHelpModalOpen ? (
        <LotteryHelpModal
          assets={assets}
          modalMeta={lotteryData.meta?.modal}
          onClose={() => {
            setIsHelpModalOpen(false)
          }}
        />
      ) : null}
    </LazyMotion>
  )
}

export default LotteryViewer
