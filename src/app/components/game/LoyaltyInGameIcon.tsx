/**
 * LoyaltyInGameIcon Component
 *
 * In-game header icon for loyalty level display with level-up animation.
 * Uses the loyalty store for dynamic data and includes glow animation on level-up.
 *
 * This component wraps InPlayHeaderIcon and adds:
 * - Automatic data binding from useLoyaltyStore
 * - Level-up glow animation via CSS pseudo-elements when isLevelingUp is true
 *
 * Animation CSS variables (matching production useLevelUpAnimation.ts):
 * - --speed: Animation duration in seconds (default: 1s)
 * - --intensity: Effect intensity 0-1 (default: 0.4)
 * - --burst-scale: Scale factor for particle effects (not used in CSS)
 *
 * IMPORTANT: The wrapper element must have:
 * - position: relative (positioning context for pseudo-elements)
 * - display: flex + align-items/justify-content: center (to shrink-wrap content)
 * - The pseudo-elements (::before, ::after) are 100% of this container's size
 *
 * @see InPlayHeaderIcon for the base icon implementation
 * @see loyalty-level-up.css for the animation keyframes
 * @see frontend/patrianna-ui-features/packages/loyalty/src/components/InGameIconView/InGameIconView.module.scss
 * @see frontend/patrianna-ui-features/packages/loyalty/src/containers/InGameIcon/hooks/useLevelUpAnimation.ts
 */

import { type CSSProperties, useMemo } from 'react'

import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { getLevelByXP, calculateProgressPercentage } from '@/app/data/loyaltyLevels'
import { InPlayHeaderIcon } from './InPlayHeaderIcon'

interface LoyaltyInGameIconProps {
  /** Click handler for opening loyalty dialog */
  onClick?: () => void
}

/**
 * CSS custom properties for level-up animation.
 * Matches production useLevelUpAnimation.ts exactly.
 */
interface LevelUpAnimationStyles extends CSSProperties {
  '--speed': string
  '--intensity': number
  '--burst-scale': number
}

/**
 * Animation config matching production defaults from useLevelUpAnimation.ts:
 * - speed: 1 (seconds)
 * - intensity: 0.4
 * - burstScale: 1.6
 */
const ANIMATION_SPEED_SECONDS = 1
const ANIMATION_INTENSITY = 0.4
const ANIMATION_BURST_SCALE = 1.6

/**
 * Wrapper size for the animation container.
 * Must be a square to ensure circular pseudo-element animation.
 * Standardized to 44px to match other in-game header icons.
 */
const WRAPPER_SIZE = 44

/**
 * Renders the Loyalty In Game Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function LoyaltyInGameIcon({ onClick }: LoyaltyInGameIconProps) {
  const { xp, isLevelingUp } = useLoyaltyData()

  // Compute derived loyalty values
  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])

  // CSS variables for the level-up animation - matches production exactly
  const animationStyles: LevelUpAnimationStyles = {
    '--speed': `${String(ANIMATION_SPEED_SECONDS)}s`,
    '--intensity': ANIMATION_INTENSITY,
    '--burst-scale': ANIMATION_BURST_SCALE,
  }

  return (
    <div
      className={`loyalty-in-game-icon ${isLevelingUp ? 'levelUp' : ''}`}
      style={{
        // Matches production .root from InGameIconView.module.scss
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        // Explicit square dimensions for circular pseudo-element animation
        width: WRAPPER_SIZE,
        height: WRAPPER_SIZE,
        // Prevent shrinking in flex container
        flexShrink: 0,
        // Animation CSS variables
        ...animationStyles,
      }}
    >
      <InPlayHeaderIcon
        data-testid='loyalty-in-game-icon-in-play-header-icon'
        icon={currentLevel.icon}
        alt='Loyalty Level'
        progress={Math.round(progressPercentage)}
        enableFlip={true}
        onClick={onClick}
      />
    </div>
  )
}

export default LoyaltyInGameIcon
