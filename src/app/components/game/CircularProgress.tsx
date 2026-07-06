/**
 * CircularProgress
 *
 * SVG-based circular progress indicator for in-game header icons.
 * Matches native InPlayHeaderIcons/components/Icon/components/CircularProgress exactly.
 *
 * Native implementation:
 * - SVG width/height: 50
 * - radius: 20 (fixed)
 * - strokeWidth: 4
 * - Background stroke: colors.homeIconProgressBorder (#7A468E)
 * - Fill stroke: colors.homeIconProgressActiveBackground (#C6FF77)
 * - transform: rotate(-90 25 25)
 * - strokeLinecap: round
 *
 * @see native/playfame-app/src/screens/GameScreen/components/GameScreenHeader/InPlayHeaderIcons/components/Icon/components/CircularProgress
 */

interface CircularProgressProps {
  /** Progress value from 0 to 100 */
  progress: number
  /** Size of the circle in pixels - native fixed at 50 */
  size?: number
  /** Stroke width in pixels - native fixed at 4 */
  strokeWidth?: number
  /** CSS class for additional styling */
  className?: string
  /** Gap angle in degrees centered at bottom (default: 0 for full circle) */
  gapAngle?: number
}

/**
 * Renders the Circular Progress mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CircularProgress({
  progress,
  size = 44, // Standardized to 44px for in-game header
  strokeWidth = 4, // Native: strokeWidth={4}
  className = '',
  gapAngle = 0, // Gap at bottom in degrees (0 = full circle)
}: CircularProgressProps) {
  // Calculate radius to fit within size, accounting for stroke width
  // radius = (size / 2) - (strokeWidth / 2) to keep stroke inside bounds
  const center = size / 2
  const radius = center - strokeWidth / 2
  const circumference = 2 * Math.PI * radius

  // For partial arc: gap is centered at bottom, arc spans the rest
  // Arc starts at bottom-left edge of gap, goes clockwise around top to bottom-right
  const arcFraction = (360 - gapAngle) / 360 // Visible portion (e.g., 0.75 for 90° gap)
  const visibleArc = circumference * arcFraction
  const gapArc = circumference * (1 - arcFraction)

  // Progress maps 0-100% to the visible arc only
  const clampedProgress = Math.min(Math.max(progress / 100, 0), 1)
  const progressArcLength = visibleArc * clampedProgress

  // Rotation: start stroke at bottom-left of gap
  // Default SVG starts at 3 o'clock (right). We rotate to position arc start.
  // For gap centered at bottom (6 o'clock = 90° from right):
  // Arc starts at (90 + gapAngle/2) degrees from 3 o'clock position
  const startRotation = 90 + gapAngle / 2

  return (
    <svg width={size} height={size} viewBox={`0 0 ${String(size)} ${String(size)}`} className={className}>
      {/* Background track - partial arc with gap at bottom */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill='transparent'
        stroke='var(--color-home-icon-progress-border)'
        strokeWidth={strokeWidth}
        strokeDasharray={gapAngle > 0 ? `${String(visibleArc)} ${String(gapArc)}` : undefined}
        strokeLinecap='round'
        transform={`rotate(${String(startRotation)} ${String(center)} ${String(center)})`}
      />
      {/* Progress fill - fills within visible arc only */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill='transparent'
        stroke='var(--color-home-icon-progress-fill)'
        strokeWidth={strokeWidth}
        strokeDasharray={`${String(progressArcLength)} ${String(circumference)}`}
        strokeLinecap='round'
        transform={`rotate(${String(startRotation)} ${String(center)} ${String(center)})`}
        style={{
          transition: 'stroke-dashoffset 0.5s ease-out',
        }}
      />
    </svg>
  )
}
