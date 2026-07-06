/**
 * InPlayHeaderIcon
 *
 * Circular icon with progress ring for in-game header.
 * Features a flip animation that alternates between showing the icon
 * and the progress percentage (production behavior).
 *
 * Native dimensions:
 * - WIDGET_SIZE = 40 (logical touch target, but content overflows)
 * - CircularProgress SVG = 50x50 (overflows the 40px touch target)
 * - Icon image = 48x48
 * - Timer badge: minWidth: 40, borderRadius: 20, marginTop: -16, top: 10
 * - Timer text: fontSize: 10, fontWeight: bold, color: black, fontVariant: tabular-nums
 * - Container gap: 18px (horizontal), 5px (vertical/landscape)
 *
 * @see frontend/patrianna-ui-features/packages/loyalty/src/components/InGameIconView
 */

import { InPlayHeaderIconView } from './InPlayHeaderIcon.parts'
import { useFlipAnimation } from '@/app/hooks/useFlipAnimation'

/** Flip interval in milliseconds (matches PlayFame: 7000ms) */
const FLIP_INTERVAL = 7000

interface InPlayHeaderIconProps {
  /** Icon image URL or placeholder text */
  icon: string
  /** Alt text for the icon */
  alt?: string
  /** Progress value from 0 to 100 */
  progress?: number
  /** Timer text to display (e.g., "13:31:19") */
  timerText?: string
  /** Claim button text (shows red CLAIM button instead of timer) */
  claimButtonText?: string
  /** Enable flip animation between icon and percentage (default: false) */
  enableFlip?: boolean
  /** Click handler */
  onClick?: () => void
  /** Whether this is a placeholder (shows gray bg with text) */
  isPlaceholder?: boolean
  /** Placeholder text when isPlaceholder is true */
  placeholderText?: string
}

function formatCompactHeaderTimer(timerText: string): string {
  const match = /^(\d{2}):(\d{2}):(\d{2})$/.exec(timerText)
  if (!match) return timerText

  const hours = match[1] ?? '00'
  const minutes = match[2] ?? '00'
  const seconds = match[3] ?? '00'
  return hours === '00' ? `${minutes}:${seconds}` : `${hours}:${minutes}`
}

/**
 * Renders the In Play Header Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function InPlayHeaderIcon({
  icon,
  alt = 'Feature icon',
  progress,
  timerText,
  claimButtonText,
  enableFlip = false,
  onClick,
  isPlaceholder = false,
  placeholderText = 'Icon',
}: InPlayHeaderIconProps) {
  const { isFlipped } = useFlipAnimation(FLIP_INTERVAL, enableFlip)
  const showTimer = timerText != null && !claimButtonText
  const displayTimerText = timerText ? formatCompactHeaderTimer(timerText) : undefined
  const showClaimButton = !!claimButtonText
  // Only show progress ring if progress is explicitly provided (questlines)
  // Chain offers don't have progress and should not show the ring
  const showProgressRing = typeof progress === 'number'
  const progressValue = progress ?? 0

  return (
    <InPlayHeaderIconView
      data-testid='in-play-header-icon'
      icon={icon}
      alt={alt}
      progressValue={progressValue}
      displayTimerText={displayTimerText}
      claimButtonText={claimButtonText}
      showTimer={showTimer}
      showClaimButton={showClaimButton}
      showProgressRing={showProgressRing}
      enableFlip={enableFlip}
      isFlipped={isFlipped}
      onClick={onClick}
      isPlaceholder={isPlaceholder}
      placeholderText={placeholderText}
    />
  )
}
