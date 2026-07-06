/**
 * CountdownRenderer Component
 *
 * Renders an animated countdown timer using bitmap font glyphs.
 * Uses flat x/y/w/h format for all positioning.
 *
 * Features:
 * - Animated countdown (decrements every second)
 * - Glyph-based digit rendering (bitmap font)
 * - Dual-mode display: glyphs for ≤99:59:59, date text for longer durations
 * - Configurable initial time
 * - Optional background image
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CountdownComponent, CountdownSlot } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'
import { TextRenderer } from './TextRenderer'

/** Maximum seconds displayable in HH:MM:SS format (99:59:59) */
const GLYPH_MAX_SECONDS = 359999

export interface CountdownRendererProps {
  /** Countdown component data from theme */
  countdown: CountdownComponent
  /** Glyph images keyed by character ('0'-'9', ':') - blob URLs */
  glyphUrls: Record<string, string>
  /** Background image URL (optional) */
  backgroundUrl?: string
  /** Scale factor for rendering */
  scale: number
  /** Remaining time in seconds */
  remainingSeconds: number
  /** Whether to animate (decrement) the countdown */
  animate?: boolean
  /** Z-index for background (default: 5) */
  backgroundZIndex?: number
  /** Z-index for digits (default: 10) */
  digitsZIndex?: number
  /** Callback fired when countdown reaches zero */
  onCountdownComplete?: () => void
  /**
   * The actual draw datetime (for date text mode).
   * When remainingSeconds > 99:59:59 and theme has countdown.date,
   * this date is formatted and displayed instead of glyphs.
   * If not provided, computed from remainingSeconds.
   */
  drawDateTime?: Date
}

/**
 * Format seconds into HH:MM:SS character array
 * Returns array of 8 characters: ['H', 'H', ':', 'M', 'M', ':', 'S', 'S']
 */
function formatTimeToChars(totalSeconds: number): string[] {
  // Clamp to valid range (0 to 99:59:59)
  const clamped = Math.max(0, Math.min(totalSeconds, GLYPH_MAX_SECONDS))

  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60

  const hh = hours.toString().padStart(2, '0')
  const mm = minutes.toString().padStart(2, '0')
  const ss = seconds.toString().padStart(2, '0')

  // Return as array: H, H, :, M, M, :, S, S
  // padStart(2, '0') guarantees at least 2 characters
  return [hh[0] ?? '0', hh[1] ?? '0', ':', mm[0] ?? '0', mm[1] ?? '0', ':', ss[0] ?? '0', ss[1] ?? '0']
}

/**
 * Format a Date to a localized datetime string using the user's browser/system settings.
 * Output format follows user's locale (e.g., "Sat 02/15, 2:00 PM" for en-US).
 */
function formatDrawDateTime(date: Date): string {
  // Use browser's locale and timezone settings
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: '2-digit',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: undefined, // Use locale default (12h for US, 24h for most of Europe)
  }).format(date)
}

/**
 * Renders the Countdown Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CountdownRenderer: React.FC<CountdownRendererProps> = ({
  countdown,
  glyphUrls,
  backgroundUrl,
  scale,
  remainingSeconds,
  animate = false,
  backgroundZIndex = 5,
  digitsZIndex = 10,
  onCountdownComplete,
  drawDateTime,
}) => {
  // Internal countdown state for animation
  const [displaySeconds, setDisplaySeconds] = useState(remainingSeconds)

  // Track if we already fired the completion callback
  const completedRef = useRef(false)
  const { clearTimeouts: clearCompletionTimer, scheduleTimeout: scheduleCompletionTimer } = useTimeoutRegistry()

  // Sync with external remainingSeconds
  useEffect(() => {
    setDisplaySeconds(remainingSeconds)
    // Reset completed flag when countdown restarts
    if (remainingSeconds > 0) {
      completedRef.current = false
    }
  }, [remainingSeconds])

  // Animation interval
  useEffect(() => {
    if (!animate) return

    const interval = setInterval(() => {
      setDisplaySeconds((prev) => {
        if (prev <= 0) return prev
        return prev - 1
      })
    }, 1000)

    return () => {
      clearInterval(interval)
    }
  }, [animate])

  // Fire callback when countdown reaches zero
  // Use a small delay to avoid race conditions with React state updates
  useEffect(() => {
    clearCompletionTimer()
    if (displaySeconds === 0 && !completedRef.current && onCountdownComplete) {
      completedRef.current = true
      scheduleCompletionTimer(() => {
        onCountdownComplete()
      }, 100)
      return clearCompletionTimer
    }
  }, [displaySeconds, onCountdownComplete, clearCompletionTimer, scheduleCompletionTimer])

  // Determine display mode: date text vs glyphs
  const useDateTextMode = displaySeconds > GLYPH_MAX_SECONDS && countdown.date !== undefined

  // Compute draw datetime if not provided
  const effectiveDrawDateTime = useMemo(() => {
    if (drawDateTime) return drawDateTime
    // Compute from remainingSeconds (stable at time of render)
    return new Date(Date.now() + remainingSeconds * 1000)
  }, [drawDateTime, remainingSeconds])

  // Format date for display (only computed when in date mode)
  const formattedDate = useMemo(() => {
    if (!useDateTextMode) return ''
    return formatDrawDateTime(effectiveDrawDateTime)
  }, [useDateTextMode, effectiveDrawDateTime])

  // Format current time to characters (for glyph mode)
  const timeChars = useMemo(() => formatTimeToChars(displaySeconds), [displaySeconds])

  // Render a single digit glyph (using flat x/y/w/h)
  const renderDigit = useCallback(
    (slot: CountdownSlot, index: number) => {
      const char = timeChars[index]
      if (!char) return null

      const glyphUrl = glyphUrls[char]
      if (!glyphUrl) return null

      return (
        <img
          key={`countdown-digit-${String(index)}`}
          src={glyphUrl}
          alt={`Digit ${char === ':' ? 'colon' : char}`}
          style={sx({
            position: 'absolute',
            left: (slot.x - slot.w / 2) * scale,
            top: (slot.y - slot.h / 2) * scale,
            width: slot.w * scale,
            height: slot.h * scale,
            maxWidth: 'none', // Prevent Tailwind reset from collapsing width in zero-dimension parents
            pointerEvents: 'none',
            zIndex: digitsZIndex,
          })}
          draggable={false}
        />
      )
    },
    [timeChars, glyphUrls, scale, digitsZIndex],
  )

  // Memoize digit elements
  const digitElements = useMemo(
    () => countdown.slots.map((slot, i) => renderDigit(slot, i)),
    [countdown.slots, renderDigit],
  )

  return (
    <>
      {/* Background (optional) - always rendered regardless of mode */}
      {backgroundUrl && (
        <ImageRenderer
          src={backgroundUrl}
          bounds={countdown.background}
          scale={scale}
          alt='Countdown background'
          zIndex={backgroundZIndex}
        />
      )}

      {/* Date text mode: display formatted draw datetime */}
      {useDateTextMode && countdown.date && (
        <TextRenderer textData={countdown.date} scale={scale} text={formattedDate} zIndex={digitsZIndex} />
      )}

      {/* Glyph mode: display digit glyphs */}
      {!useDateTextMode && digitElements}
    </>
  )
}

export default CountdownRenderer
