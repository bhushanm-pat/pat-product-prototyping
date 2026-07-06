/**
 * DrawSlotMachineRenderer Component
 *
 * Animated slot machine with 3 vertical reels that spin and stop sequentially.
 * Ported from figma-questline-exporter/src/ui/components/base/DrawPreview.tsx
 *
 * Features:
 * - Realistic vertical scrolling reel animation
 * - Staggered start (cascade effect)
 * - Sequential reel stopping (left to right)
 * - Ease-in acceleration, ease-out deceleration
 * - Spring physics settling with bounce
 * - Scale pop reveal animation
 * - Smooth velocity-based motion blur
 * - Stutter animation for near-miss (lose) cases
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DrawComponent, DrawIconState, DrawSlot } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { DRAW_ICON_STATES } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'
import {
  DRAW_SLOT_MACHINE_DEFAULTS,
  DRAW_SLOT_MACHINE_TIMING,
  advanceReelAnimation,
  createInitialReelAnimationStates,
  getDrawSlotBlurAmount,
  getReelDecelerationPlan,
  getReelLandingTarget,
  getReelStopDelay,
  prepareReelsForSpin,
  type ReelAnimationState,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/components/renderers/drawSlotMachineModel'

// =============================================================================
// TYPES
// =============================================================================

export interface DrawSlotMachineRendererProps {
  /** Draw component data from theme */
  draw: DrawComponent
  /** Glyph images keyed by state - blob URLs */
  glyphUrls: Record<string, string>
  /** Background image URL */
  backgroundUrl: string
  /** Scale factor for rendering */
  scale: number
  /** Whether the animation is currently running */
  isAnimating: boolean
  /** Target result for the reels (what to land on) */
  targetResult?: DrawIconState[]
  /** Whether this is a losing result (enables stutter animation) */
  isLoseResult?: boolean
  /** Callback when animation completes (after stutter if losing) */
  onAnimationComplete?: () => void
  /** Callback when stutter animation completes (before shake, only for losses) */
  onStutterComplete?: () => void
  /** Z-index for background (default: 5) */
  backgroundZIndex?: number
  /** Z-index for icons (default: 10) */
  iconsZIndex?: number
  /** Spin duration in ms before first reel stops (default: 1500) */
  spinDuration?: number
  /** Delay between each reel stopping in ms (default: 600) */
  reelStopDelay?: number
  /** Initial spin velocity in icon heights per second (default: 15) */
  spinVelocity?: number
}

// =============================================================================
// COMPONENT
// =============================================================================

/** Renders the animated three-reel draw result slot machine. */
export const DrawSlotMachineRenderer: React.FC<DrawSlotMachineRendererProps> = ({
  draw,
  glyphUrls,
  backgroundUrl,
  scale,
  isAnimating,
  targetResult = ['default', 'default', 'default'],
  isLoseResult = false,
  onAnimationComplete,
  onStutterComplete,
  backgroundZIndex = 5,
  iconsZIndex = 10,
  spinDuration = DRAW_SLOT_MACHINE_DEFAULTS.spinDuration,
  reelStopDelay = DRAW_SLOT_MACHINE_DEFAULTS.reelStopDelay,
  spinVelocity = DRAW_SLOT_MACHINE_DEFAULTS.spinVelocity,
}) => {
  const slots = draw.slots

  // Initialize reel animation states
  const [reels, setReels] = useState<ReelAnimationState[]>(() => createInitialReelAnimationStates(slots.length))

  // Track if draw animation has started (to stop idle animation)
  const [hasDrawStarted, setHasDrawStarted] = useState(false)

  // Refs for animation
  const animationFrameRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const hasCompletedRef = useRef(false)
  const hasStutterCompletedRef = useRef(false)
  const reelsRef = useRef<ReelAnimationState[]>(reels)
  const { scheduleTimeout, clearTimeouts } = useTimeoutRegistry()

  // Cleanup function
  const cleanup = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    clearTimeouts()
  }, [clearTimeouts])

  // Animation loop with phase-based state machine
  const animate = useCallback(
    (timestamp: number) => {
      const now = performance.now()

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp
      }

      const deltaTime = (timestamp - lastTimeRef.current) / 1000
      lastTimeRef.current = timestamp

      const prevReels = reelsRef.current

      const newReels: ReelAnimationState[] = prevReels.map((reel, reelIndex) => {
        return advanceReelAnimation(reel, reelIndex, now, deltaTime, spinVelocity)
      })

      // Update refs and state
      reelsRef.current = newReels
      setReels(newReels)

      // Trigger stutter complete callback (after spring settles)
      const shouldTriggerStutter = newReels.some(
        (reel) => reel.phase === 'springingBack' && reel.phaseStartTime === now,
      )
      if (shouldTriggerStutter) {
        hasStutterCompletedRef.current = true
        onStutterComplete?.()
      }

      // Continue animation if any reel is active
      const anyActive = newReels.some((r) => r.phase !== 'complete' && r.phase !== 'idle')

      if (anyActive) {
        animationFrameRef.current = requestAnimationFrame(animate)
      } else {
        animationFrameRef.current = null
        // Trigger completion callback
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true
          onAnimationComplete?.()
        }
      }
    },
    [onAnimationComplete, onStutterComplete, spinVelocity],
  )

  // Start animation when isAnimating becomes true
  useEffect(() => {
    if (!isAnimating) {
      cleanup()
      return
    }

    // Reset state
    setHasDrawStarted(true)
    hasCompletedRef.current = false
    hasStutterCompletedRef.current = false
    cleanup()
    lastTimeRef.current = 0

    // Initialize reels in idle state
    const initialReels = prepareReelsForSpin(reelsRef.current, targetResult, isLoseResult)
    reelsRef.current = initialReels
    setReels(initialReels)

    // ========================================
    // STAGGERED START TIMERS
    // ========================================
    slots.forEach((_, reelIndex) => {
      const startDelay = reelIndex * DRAW_SLOT_MACHINE_TIMING.reelStartStagger

      scheduleTimeout(() => {
        const updatedReels = [...reelsRef.current]
        const current = updatedReels[reelIndex]
        if (!current) return
        updatedReels[reelIndex] = {
          ...current,
          phase: 'accelerating',
          phaseStartTime: performance.now(),
          velocity: 0,
        }
        reelsRef.current = updatedReels
        setReels(updatedReels)

        // Start animation loop when first reel starts
        if (reelIndex === 0) {
          animationFrameRef.current = requestAnimationFrame(animate)
        }
      }, startDelay)
    })

    // ========================================
    // STAGGERED STOP TIMERS
    // ========================================

    slots.forEach((_, reelIndex) => {
      const stopDelay = getReelStopDelay(reelIndex, spinDuration, reelStopDelay)

      scheduleTimeout(() => {
        const updatedReels = [...reelsRef.current]
        const currentReel = updatedReels[reelIndex]
        if (!currentReel) return

        // Only transition if still spinning
        if (currentReel.phase === 'spinning' || currentReel.phase === 'accelerating') {
          const currentOffset = currentReel.offset

          // Determine landing target (overshoot for lose reel 2, actual target otherwise)
          const landingTarget = getReelLandingTarget(currentReel, reelIndex)
          const { decelEndOffset } = getReelDecelerationPlan(currentOffset, landingTarget)

          updatedReels[reelIndex] = {
            ...currentReel,
            phase: 'decelerating',
            phaseStartTime: performance.now(),
            decelStartOffset: currentOffset,
            decelEndOffset: decelEndOffset,
          }
          reelsRef.current = updatedReels
          setReels(updatedReels)
        }
      }, stopDelay)
    })

    return cleanup
  }, [isAnimating, targetResult, isLoseResult, slots, spinDuration, reelStopDelay, cleanup, animate, scheduleTimeout])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])

  // Render a single reel with vertical scrolling strip
  const renderReel = useCallback(
    (slot: DrawSlot, reelIndex: number) => {
      if (reelIndex >= reels.length) return null
      const reel = reels[reelIndex]
      if (!reel) return null

      const slotWidth = slot.w * scale
      const slotHeight = slot.h * scale
      const iconHeight = slotHeight

      const visibleIcons = 3
      const startIndex = Math.floor(reel.offset) - 1

      // Calculate position of target icon in the strip
      const positionInStrip = reel.offset - startIndex
      const translateY = -positionInStrip * iconHeight

      // Calculate blur based on velocity
      const blurAmount = getDrawSlotBlurAmount(reel.velocity, spinVelocity)
      const blurFilter = blurAmount > 0.1 ? `blur(${blurAmount.toFixed(1)}px)` : 'none'

      // Determine if actively animating (for willChange optimization)
      const isActivePhase = reel.phase !== 'complete' && reel.phase !== 'idle'

      return (
        <div
          key={`reel-container-${String(reelIndex)}`}
          style={sx({
            position: 'absolute',
            left: (slot.x - slot.w / 2) * scale,
            top: (slot.y - slot.h / 2) * scale,
            width: slotWidth,
            height: slotHeight,
            overflow: 'hidden',
            zIndex: iconsZIndex,
            pointerEvents: 'none',
          })}
        >
          <div
            style={sx({
              position: 'absolute',
              left: 0,
              top: 0,
              width: slotWidth,
              transform: `translateY(${String(translateY)}px) scale(${String(reel.scale)})`,
              transformOrigin: 'center center',
              willChange: isActivePhase ? 'transform' : 'auto',
            })}
          >
            {Array.from({ length: visibleIcons + 2 }, (_, i) => {
              const iconIndex = startIndex + i
              const wrappedIndex =
                ((iconIndex % DRAW_ICON_STATES.length) + DRAW_ICON_STATES.length) % DRAW_ICON_STATES.length
              const state = DRAW_ICON_STATES[wrappedIndex]
              if (!state) return null
              const glyphUrl = glyphUrls[state]

              if (!glyphUrl) return null

              // Only show idle animation before the draw has started
              const showIdleAnimation = !hasDrawStarted

              return (
                <img
                  key={`reel-${String(reelIndex)}-icon-${String(i)}`}
                  src={glyphUrl}
                  alt={state}
                  className={showIdleAnimation ? `slot-icon-idle slot-icon-idle-${String(reelIndex)}` : ''}
                  style={sx({
                    display: 'block',
                    width: slotWidth,
                    height: iconHeight,
                    maxWidth: 'none',
                    objectFit: 'contain',
                    filter: blurFilter,
                  })}
                  draggable={false}
                />
              )
            })}
          </div>
        </div>
      )
    },
    [reels, glyphUrls, scale, iconsZIndex, hasDrawStarted, spinVelocity],
  )

  // Memoize reel elements
  const reelElements = useMemo(() => slots.map((slot, i) => renderReel(slot, i)), [slots, renderReel])

  return (
    <>
      {/* Background */}
      <ImageRenderer
        src={backgroundUrl}
        bounds={draw.background}
        scale={scale}
        alt='Draw background'
        zIndex={backgroundZIndex}
      />
      {/* Reel strips */}
      {reelElements}
    </>
  )
}

export default DrawSlotMachineRenderer
