import {
  useFormattedCountdown,
  useFormattedExpirationCountdown,
  useLotteryDialogState,
  useTicketBalance,
  useUIState,
} from '@/app/stores/features/useLotteryStore'
import { useBrand } from '@/app/brands'
import { getLotteryWidePillSrc } from '@/app/components/feature-swimlane/featureIconAssets'
import { useFlipAnimation } from '@/app/hooks/useFlipAnimation'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { formatCompact } from '@/app/utils/formatUtils'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  createLotteryTicketParticle,
  getLotteryInPlayViewState,
  getLotteryTicketDelta,
  type LotteryTicketParticle,
} from './LotteryInPlayIcon.model'
import { LOTTERY_PROGRESS_TRANSITION_MS, LotteryInPlayButton, LotteryTicketParticles } from './LotteryInPlayIcon.parts'

/** Flip interval in milliseconds (matches loyalty widget) */
const FLIP_INTERVAL = 7000

/**
 * LotteryInPlayIcon - In-game header widget for the lottery/hourly draw
 *
 * Uses pre-rendered background images (1411x519px) with functional overlays:
 * - COLLECTING: Flip between front (image + SVG progress bar) and back (image + ticket icon + count)
 * - DRAW AVAILABLE: Static draw image, pulsing
 * - CLAIM AVAILABLE: Static win image, pulsing, expiration timer
 *
 * Features:
 * - Background images sized to fill header height with correct aspect ratio
 * - SVG rect-based progress bar overlaid on front image (collecting state)
 * - Wrap-around progress animation (100% -> snap 0% -> new position)
 * - Flip animation every 7 seconds in collecting state
 * - Timer badge below widget
 * - Floating "+N" particle animation when tickets are earned
 */
export const LotteryInPlayIcon = () => {
  const brand = useBrand()
  const uiState = useUIState()
  const countdown = useFormattedCountdown()
  const expirationCountdown = useFormattedExpirationCountdown()
  const { regularTickets, progressToNextTicket } = useTicketBalance()
  const { open } = useLotteryDialogState()
  const [ticketParticles, setTicketParticles] = useState<LotteryTicketParticle[]>([])
  const prevTicketsRef = useRef(regularTickets)
  const nextParticleIdRef = useRef(0)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isVisibleRef = useRef(true)

  const viewState = getLotteryInPlayViewState(uiState, countdown, expirationCountdown)
  const { isCollecting, shouldPulse, timerText } = viewState

  // Flip animation - only enabled in collecting state
  const { isFlipped } = useFlipAnimation(FLIP_INTERVAL, isCollecting)

  // Track if widget is visible in viewport - only show particles when visible
  useEffect(() => {
    const button = buttonRef.current
    if (!button) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) isVisibleRef.current = entry.isIntersecting
      },
      { threshold: 0.5 },
    )

    observer.observe(button)
    return () => {
      observer.disconnect()
    }
  }, [])

  // --- Wrap-around progress animation state ---
  const [displayProgress, setDisplayProgress] = useState(progressToNextTicket || 0)
  const [disableTransition, setDisableTransition] = useState(false)
  const prevProgressRef = useRef(progressToNextTicket || 0)
  const isAnimatingRef = useRef(false)
  const { clearTimeouts: clearWrapTimers, scheduleTimeout: scheduleWrapTimer } = useTimeoutRegistry()

  // Remove particle after CSS animation completes
  const handleParticleAnimationEnd = useCallback((particleId: number) => {
    setTicketParticles((prev) => prev.filter((p) => p.id !== particleId))
  }, [])

  // Trigger floating particle animation on ticket increase (only if visible)
  useEffect(() => {
    const earnedAmount = getLotteryTicketDelta(regularTickets, prevTicketsRef.current)
    if (earnedAmount > 0 && buttonRef.current && isVisibleRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      nextParticleIdRef.current += 1
      const newParticle = createLotteryTicketParticle(nextParticleIdRef.current, earnedAmount, rect)
      setTicketParticles((prev) => [...prev, newParticle])
    }
    prevTicketsRef.current = regularTickets
  }, [regularTickets])

  // Handle progress changes with wrap-around animation (continuous forward motion)
  useEffect(() => {
    const newProgress = progressToNextTicket || 0
    const prevProgress = prevProgressRef.current

    // Detect wrap-around: new progress is less than previous (earned a ticket and overshot)
    if (newProgress < prevProgress && !isAnimatingRef.current) {
      isAnimatingRef.current = true

      clearWrapTimers()

      // Step 1: Animate to 100% (complete the circle)
      setDisableTransition(false)
      setDisplayProgress(1)

      // Step 2: After completing to 100%, snap to 0% instantly
      scheduleWrapTimer(() => {
        setDisableTransition(true)
        setDisplayProgress(0)

        // Step 3: After snap to 0%, animate forward to new position
        scheduleWrapTimer(() => {
          setDisableTransition(false)
          setDisplayProgress(newProgress)
          isAnimatingRef.current = false
        }, 50) // Small delay to ensure the snap renders before animating
      }, LOTTERY_PROGRESS_TRANSITION_MS)
    } else if (!isAnimatingRef.current) {
      // Normal forward progress
      setDisplayProgress(newProgress)
    }

    prevProgressRef.current = newProgress
  }, [progressToNextTicket, clearWrapTimers, scheduleWrapTimer])

  const frontImageSrc = getLotteryWidePillSrc(brand.id, viewState.frontImageKind)
  const backImageSrc = getLotteryWidePillSrc(brand.id, 'collectingBack')
  const ticketCountText = formatCompact(regularTickets, { decimals: 0 })

  return (
    <div className='relative flex-shrink-0'>
      <LotteryInPlayButton
        backImageSrc={backImageSrc}
        buttonRef={buttonRef}
        disableProgressTransition={disableTransition}
        displayProgress={displayProgress}
        frontImageSrc={frontImageSrc}
        isFlipped={isFlipped}
        onOpen={open}
        shouldPulse={shouldPulse}
        showBack={isCollecting}
        ticketCountText={ticketCountText}
        timerText={timerText}
      >
        {ticketParticles.length > 0 &&
          createPortal(
            <LotteryTicketParticles particles={ticketParticles} onAnimationEnd={handleParticleAnimationEnd} />,
            document.body,
          )}
      </LotteryInPlayButton>
    </div>
  )
}
