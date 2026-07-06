/**
 * AlbumSetIcon
 *
 * Monopoly Go-style circular set icon for the card album page.
 * Features character image with overflow at top/sides (but not bottom),
 * SVG text label overlapping the circle's bottom edge, and a progress pill.
 *
 * 4-layer z-stack (both images share identical coordinates):
 *   z-0: Circle background (gradient fill)
 *   z-1: Character image clipped to circle (overflow: hidden)
 *   z-2: Border ring (border only, no background)
 *   z-3: Same image clipped to top ~65% (overflow above border)
 *
 * @module AlbumSetIcon
 */

import { memo, type CSSProperties } from 'react'
import './AlbumSetIcon.css'

/** Props for the AlbumSetIcon component */
export interface AlbumSetIconProps {
  /** Set display name (rendered via SVG for auto-sizing/wrapping) */
  name: string
  /** Path to the set icon image (transparent PNG) */
  image: string
  /** Base color for border ring, text stroke, and progress fill */
  baseColor: string
  /** Number of cards owned in this set */
  owned: number
  /** Total number of cards in this set */
  total: number
  /** Size of the circular icon in px */
  size?: number
  /** Optional custom font family for the set name label */
  fontFamily?: string
  /** Hide the progress pill below the name label */
  hideProgress?: boolean
  /** Whether the set has new cards the user hasn't viewed yet */
  hasNewCards?: boolean
  /** Hide the completion checkmark badge */
  hideCheck?: boolean
  /** Set is completed but rewards not yet claimed — shows attention pulse */
  claimable?: boolean
  /** Click handler */
  onClick?: () => void
  /** Optional test id for interaction audits */
  'data-testid'?: string
}

/**
 * Circular set icon with character overflow, SVG name label, and progress pill.
 *
 * @param props - Set icon configuration
 * @returns A styled album set icon element
 *
 * @example
 * ```tsx
 * <AlbumSetIcon
 *   name="Cute Pets"
 *   image="/assets/images/set-icons/pets.webp"
 *   baseColor="var(--color-info)"
 *   owned={3}
 *   total={9}
 * />
 * ```
 */
export const AlbumSetIcon = memo(function AlbumSetIcon({
  name,
  image,
  baseColor,
  owned,
  total,
  size = 100,
  fontFamily,
  hideProgress,
  hasNewCards,
  hideCheck,
  claimable,
  onClick,
  'data-testid': testId = 'album-set-icon',
}: AlbumSetIconProps) {
  const pct = total > 0 ? (owned / total) * 100 : 0
  const isComplete = total > 0 && owned >= total

  const style = {
    '--set-color': baseColor,
    '--set-icon-size': `${String(size)}px`,
  } as CSSProperties

  return (
    <button
      data-testid={testId}
      type='button'
      className={`album-set-icon${claimable ? ' album-set-icon--claimable' : ''}`}
      style={style}
      onClick={onClick}
    >
      {/* Circle with character */}
      <div className='album-set-icon__circle'>
        {/* z-0: Background fill */}
        <div className='album-set-icon__bg' />

        {/* z-1: Character inside circle (clipped) */}
        <div className='album-set-icon__inner'>
          <img src={image} alt='' draggable={false} />
        </div>

        {/* z-2: Border ring only */}
        <div className={`album-set-icon__ring${isComplete ? ' album-set-icon__ring--complete' : ''}`} />

        {/* z-3: Character overflow (top & sides only) */}
        <div className='album-set-icon__overflow'>
          <img src={image} alt='' draggable={false} />
        </div>

        {/* z-4: Completion checkmark badge */}
        {isComplete && !hideCheck && (
          <div className='album-set-icon__check' aria-label='Set complete'>
            <svg viewBox='0 0 24 24' fill='none'>
              <path
                d='M5 13l4 4L19 7'
                stroke='var(--color-base-100)'
                strokeWidth='3'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          </div>
        )}

        {/* z-4: New card badge — only when not complete */}
        {!isComplete && hasNewCards && (
          <div className='album-set-icon__new-badge' aria-label='New cards'>
            <span>!</span>
          </div>
        )}
      </div>

      {/* SVG name label — overlaps bottom of circle */}
      <div className='album-set-icon__label-zone'>
        <SetNameLabel name={name} color={baseColor} fontFamily={fontFamily} />
      </div>

      {/* Progress pill — fixed position below label zone */}
      {!hideProgress && (
        <div className={`album-set-icon__progress${isComplete ? ' album-set-icon__progress--complete' : ''}`}>
          <div className='album-set-icon__progress-fill' style={{ inlineSize: `${String(pct)}%` }} />
          <span className='album-set-icon__progress-text'>
            {owned}/{total}
          </span>
        </div>
      )}
    </button>
  )
})

/* ─── SVG Name Label ─── */

/**
 * Renders set name as SVG text with base foreground fill and baseColor stroke,
 * matching the Monopoly Go style. Splits into two lines when the name
 * exceeds 11 characters. One-liner is vertically centered to align with
 * where a two-liner's midpoint would be.
 */
function SetNameLabel({ name, color, fontFamily }: { name: string; color: string; fontFamily?: string }) {
  const words = name.split(' ')
  const multiLine = name.length > 11 && words.length >= 2
  const line1 = multiLine ? words.slice(0, Math.ceil(words.length / 2)).join(' ') : name
  const line2 = multiLine ? words.slice(Math.ceil(words.length / 2)).join(' ') : ''

  /* Fixed viewBox height — same for both 1-line and 2-line.
     This ensures the SVG (and its parent) is always the same height,
     keeping the progress bar at a consistent vertical position. */
  const svgH = 28

  const textProps = {
    textAnchor: 'middle' as const,
    dominantBaseline: 'middle' as const,
    fill: 'var(--color-base-100)',
    stroke: `color-mix(in srgb, ${color} 70%, var(--color-base-0))`,
    strokeWidth: 3.5,
    paintOrder: 'stroke fill' as const,
    fontWeight: 900,
    fontSize: 11,
    fontFamily: fontFamily ?? 'system-ui, sans-serif',
    letterSpacing: '0.03em',
  }

  return (
    <svg
      viewBox={`0 0 100 ${String(svgH)}`}
      preserveAspectRatio='xMidYMid meet'
      className='album-set-icon__label'
      role='img'
      aria-label={name}
    >
      {multiLine ? (
        <>
          <text x='50' y={svgH * 0.33} {...textProps}>
            {line1.toUpperCase()}
          </text>
          <text x='50' y={svgH * 0.72} {...textProps}>
            {line2.toUpperCase()}
          </text>
        </>
      ) : (
        <text x='50' y={svgH * 0.5} {...textProps}>
          {name.toUpperCase()}
        </text>
      )}
    </svg>
  )
}
