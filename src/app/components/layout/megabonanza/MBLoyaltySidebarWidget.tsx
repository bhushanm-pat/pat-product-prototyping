/**
 * MBLoyaltySidebarWidget — MegaBonanza Loyalty Lounge sidebar widget
 *
 * Mirrors the production MegaBonanza loyalty sidebar:
 *   - Loyalty Lounge logo (LL_Logo_world_cup.png) centered at the top
 *   - A pill progress track with the current-level knob overlapping the left
 *     end and the next-level knob overlapping the right end
 *
 * @see frontend/web-patrianna-features/packages/loyalty/src/components/ui/sidebar-widget.tsx
 * @see frontend/web-patrianna-features/packages/loyalty/src/components/ui/progress-bar.tsx
 */

import '@/app/styles/mb-loyalty-sidebar-widget.css'
import { useMemo, type CSSProperties } from 'react'
import { m as MotionEl } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { getLevelByXP, calculateProgressPercentage } from '@/app/data/loyaltyLevels'

/** Production loyalty lounge logo served from the MegaBonanza CDN. */
const LOYALTY_LOUNGE_LOGO = 'https://storage.googleapis.com/www.megabonanza.com/en-us/brand-logos/LL_Logo_world_cup.png'

interface MBLoyaltySidebarWidgetProps {
  onClick?: () => void
  className?: string
  'data-testid'?: string
}

/**
 * Renders the MegaBonanza Loyalty Lounge sidebar widget with progress bar.
 * @param props - Component props
 * @returns MegaBonanza loyalty sidebar widget
 */
export function MBLoyaltySidebarWidget({
  onClick,
  className,
  'data-testid': dataTestId = 'mb-loyalty-sidebar-widget',
}: MBLoyaltySidebarWidgetProps) {
  const { xp } = useLoyaltyData()
  const openDialog = useUIStore((state) => state.openDialog)

  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])

  const handleClick = () => {
    openDialog('loyalty')
    onClick?.()
  }

  const progressStyle = {
    '--mb-loyalty-progress': `${String(progressPercentage)}%`,
  } as CSSProperties

  return (
    <MotionEl.button
      data-testid={dataTestId}
      type='button'
      className={cn('mb-loyalty-widget', className)}
      onClick={handleClick}
      aria-label={`Loyalty Lounge - ${String(progressPercentage)}% progress`}
    >
      <img src={LOYALTY_LOUNGE_LOGO} alt='Loyalty Lounge' className='mb-loyalty-widget__logo' />

      <div className='mb-loyalty-widget__progress'>
        {/* Current-level knob (left) */}
        <span className='mb-loyalty-widget__knob mb-loyalty-widget__knob--current' aria-hidden='true' />

        {/* Track + fill */}
        <div className='mb-loyalty-widget__track' style={progressStyle}>
          <span className='mb-loyalty-widget__fill' />
        </div>

        {/* Next-level knob (right) */}
        <span className='mb-loyalty-widget__knob mb-loyalty-widget__knob--next' aria-hidden='true' />
      </div>
    </MotionEl.button>
  )
}

MBLoyaltySidebarWidget.displayName = 'MBLoyaltySidebarWidget'
