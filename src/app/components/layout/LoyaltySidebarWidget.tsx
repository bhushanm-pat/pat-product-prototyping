/**
 * LoyaltySidebarWidget Component
 *
 * A compact loyalty progress widget displayed in the sidebar drawer.
 * Matches the PlayFame production LoyaltySidebar component design.
 *
 * Features:
 * - Current level name display
 * - Progress bar with current/next level icons
 * - XP remaining to next level text
 * - Background image matching production design
 *
 * @see frontend/b2-playfame-ui/src/features/loyalty/components/LoyaltySidebar/
 */

import { type CSSProperties, useMemo } from 'react'

import { cn } from '@/app/utils/cn'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { getLevelByXP, getNextLevel, calculateProgressPercentage } from '@/app/data/loyaltyLevels'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { m as MotionEl } from 'motion/react'

/**
 * Format XP value with abbreviation for large numbers.
 * @param xp - XP value to format
 */
function formatXP(xp: number): string {
  if (xp >= 1000000) {
    return `${(xp / 1000000).toFixed(1)}M`
  }
  if (xp >= 1000) {
    return `${(xp / 1000).toFixed(1)}K`
  }
  return xp.toString()
}

interface LoyaltySidebarWidgetProps {
  /** Optional click handler - defaults to opening loyalty dialog */
  onClick?: () => void
  /** Additional class name */
  className?: string
  /** Test id override for the widget button */
  'data-testid'?: string
}

/**
 * LoyaltySidebarWidget displays loyalty progress in the sidebar.
 *
 * Shows current level, progress bar with level icons, and XP remaining.
 * Clicking opens the full loyalty dialog.
 *
 * @param props - Component props
 * @returns Loyalty sidebar widget element
 */
export function LoyaltySidebarWidget({
  onClick,
  className,
  'data-testid': dataTestId = 'loyalty-sidebar-widget-click',
}: LoyaltySidebarWidgetProps) {
  const { xp } = useLoyaltyData()
  const openDialog = useUIStore((state) => state.openDialog)

  // Compute derived loyalty values
  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const nextLevel = useMemo(() => getNextLevel(currentLevel) ?? currentLevel, [currentLevel])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])
  const isMaxLevel = useMemo(() => getNextLevel(currentLevel) === undefined, [currentLevel])

  // Calculate XP remaining to next level
  const xpRemaining = isMaxLevel ? 0 : (nextLevel.xpRequired ?? 0) - xp
  const xpRemainingText = isMaxLevel ? 'Max Level' : `${formatXP(xpRemaining)} XP to next level`

  const handleClick = () => {
    // Always open the loyalty dialog
    openDialog('loyalty')
    // Also call the optional onClick (e.g., to close the sidebar)
    onClick?.()
  }

  const progressStyle = {
    '--loyalty-sidebar-progress-value': progressPercentage,
  } as CSSProperties

  return (
    <MotionEl.button
      data-testid={dataTestId}
      type='button'
      className={cn('loyalty-sidebar-widget', className)}
      onClick={handleClick}
      aria-label={`Loyalty: ${currentLevel.name} - ${String(progressPercentage)}% progress`}
    >
      {/* Top Row: Current Level Name */}
      <div className='loyalty-sidebar-widget__level-name'>{currentLevel.name}</div>

      {/* Progress Bar Container */}
      <div className='loyalty-sidebar-widget__progress-container'>
        {/* Current Level Icon */}
        <div className='loyalty-sidebar-widget__level-icon loyalty-sidebar-widget__level-icon--current'>
          <img src={currentLevel.icon} alt={currentLevel.name} className='loyalty-sidebar-widget__level-img' />
          {/* Brands with textless gold theming render the rank as a DOM badge via CSS */}
          <span className='loyalty-sidebar-widget__level-rank' aria-hidden='true'>
            {currentLevel.rank}
          </span>
        </div>

        {/* Progress Bar */}
        <div className='loyalty-sidebar-widget__progress-bar' style={progressStyle}>
          <div className='loyalty-sidebar-widget__progress-fill' />
        </div>

        {/* Next Level Icon */}
        <div className='loyalty-sidebar-widget__level-icon loyalty-sidebar-widget__level-icon--next'>
          <img src={nextLevel.icon} alt={nextLevel.name} className='loyalty-sidebar-widget__level-img' />
          <span className='loyalty-sidebar-widget__level-rank' aria-hidden='true'>
            {nextLevel.rank}
          </span>
        </div>
      </div>

      {/* Bottom Row: XP Remaining */}
      <div className='loyalty-sidebar-widget__xp-remaining'>{xpRemainingText}</div>
    </MotionEl.button>
  )
}

LoyaltySidebarWidget.displayName = 'LoyaltySidebarWidget'

export default LoyaltySidebarWidget
