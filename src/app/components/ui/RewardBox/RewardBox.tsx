/**
 * RewardBox Component
 *
 * Foundation component for displaying reward icons with optional
 * adornments (e.g., "FREE" banner) and claimed state.
 *
 * @example
 * ```tsx
 * <RewardBox iconUrl="/coins.png" alt="Gold Coins" />
 * <RewardBox iconUrl="/sc.png" freeAdornmentUrl="/free.png" size="lg" />
 * <RewardBox iconUrl="/prize.png" claimed />
 * ```
 *
 * Native PlayFame tokens used:
 * - Background: tournament slider surface
 * - Border: transparent by default, success when claimed
 * - Border radius: 6px
 * - Sizes: sm=16x16, md=48x48, lg=64x64
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** RewardBox size variants */
export type RewardBoxSize = 'sm' | 'md' | 'lg'

export interface RewardBoxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** URL for the reward icon image */
  iconUrl?: string
  /** Alt text for the icon */
  alt?: string
  /** Optional URL for "FREE" or other adornment overlay */
  freeAdornmentUrl?: string
  /** Size variant */
  size?: RewardBoxSize
  /** Whether reward has been claimed (shows green border + checkmark) */
  claimed?: boolean
  /** Whether to show the checkmark when claimed */
  showClaimedCheckmark?: boolean
}

/**
 * CSS tokens for RewardBox.
 * Uses CSS variables from tailwind.css theme.
 */
const TOKENS = {
  bg: 'var(--color-tournament-slider-bg)',
  borderDefault: 'transparent',
  borderClaimed: 'var(--color-success)',
}

/**
 * Size configurations matching native app.
 */
const sizeConfig: Record<RewardBoxSize, { boxSize: number; borderRadius: string }> = {
  sm: { boxSize: 16, borderRadius: '4px' },
  md: { boxSize: 48, borderRadius: '6px' },
  lg: { boxSize: 64, borderRadius: '6px' },
}

/**
 * RewardBox component for displaying reward icons.
 *
 * Renders a styled container with the reward icon, optional adornment,
 * and claimed state indicator.
 */
export const RewardBox = ({
  ref,
  iconUrl,
  alt = 'Reward',
  freeAdornmentUrl,
  size = 'lg',
  claimed = false,
  showClaimedCheckmark = true,
  className,
  style,
  ...props
}: RewardBoxProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const { boxSize, borderRadius } = sizeConfig[size]
  const borderColor = claimed ? TOKENS.borderClaimed : TOKENS.borderDefault

  return (
    <div
      ref={ref}
      className={cn('relative flex items-center justify-center shrink-0', className)}
      style={sx({
        backgroundColor: TOKENS.bg,
        border: `2px solid ${borderColor}`,
        borderRadius,
        width: `${String(boxSize)}px`,
        height: `${String(boxSize)}px`,
        ...style,
      })}
      {...props}
    >
      {/* Main reward icon */}
      {iconUrl && <img src={iconUrl} alt={alt} className='block w-full h-full object-contain' />}

      {/* "FREE" adornment overlay */}
      {freeAdornmentUrl && (
        <img
          src={freeAdornmentUrl}
          alt='Free'
          className='absolute w-full h-auto inset-block-start-0 inset-inline-start-0 z-[1] pointer-events-none'
          style={sx({ top: 0, left: 0 })}
        />
      )}

      {/* Claimed checkmark (bottom-right corner) */}
      {claimed && showClaimedCheckmark && (
        <div
          className='absolute'
          style={sx({
            insetBlockEnd: '4px',
            insetInlineEnd: '8px',
            bottom: '4px',
            right: '8px',
            display: 'inline-block',
            transform: 'rotate(45deg)',
            height: '20px',
            width: '12px',
            borderBottom: `5px solid ${TOKENS.borderClaimed}`,
            borderRight: `5px solid ${TOKENS.borderClaimed}`,
          })}
          aria-hidden='true'
        />
      )}
    </div>
  )
}

RewardBox.displayName = 'RewardBox'

export default RewardBox
