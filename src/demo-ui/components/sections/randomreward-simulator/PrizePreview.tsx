/**
 * PrizePreview Component
 *
 * Shows a visual preview of how a prize will look when won.
 * Displays the prize with celebration styling matching the dialog.
 *
 * Uses CSS custom properties for theming - dynamic theme values are set
 * as CSS variables on the container, and children use var() references.
 */

import React, { useMemo } from 'react'
import { Gift, Sparkles } from 'lucide-react'
import type { PrizeViewModel, RandomRewardTheme } from '@/app/randomreward-simulator'
import { getThemeConfig } from '@/app/randomreward-simulator'
import { getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'

/** Prize icon URLs - uses locally stored images */
const PRIZE_ICONS: Record<string, string> = {
  GC: '/assets/images/icons/goldcoins.webp',
  SC: '/assets/images/icons/sc.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  XP: '/assets/images/rewards/badge.webp',
  PURCHASE_OFFER: '/assets/images/random-rewards/wheel/present.webp',
  NO_WIN: '/assets/images/random-rewards/wheel/present.webp',
  AVATAR: getDefaultRewardAvatarSrc(),
}

/**
 * Prize type color class mappings.
 * Uses CSS classes that reference demo-ui theme variables.
 */
const PRIZE_COLOR_CLASSES: Record<string, string> = {
  GC: 'text-prize-gc',
  SC: 'text-prize-sc',
  FREE_SPINS: 'text-text-primary',
  XP: 'text-accent',
  PURCHASE_OFFER: 'text-accent',
  AVATAR: 'text-accent',
  NO_WIN: 'text-text-tertiary',
}

interface PrizePreviewProps {
  /** Prize to preview */
  prize: PrizeViewModel | null
  /** Theme for styling */
  theme: RandomRewardTheme
  /** Label to display above preview */
  label?: string
}

/**
 * Renders the Prize Preview mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PrizePreview: React.FC<PrizePreviewProps> = ({ prize, theme, label = 'Preview' }) => {
  const themeConfig = getThemeConfig(theme)

  // Set CSS custom properties for the theme - keeps dynamic values in one place
  const themeVars = useMemo(
    () =>
      ({
        '--preview-bg': `${themeConfig.backgroundColor}dd`,
        '--preview-accent': themeConfig.accentColor,
        '--preview-text': themeConfig.textColor,
      }) as React.CSSProperties,
    [themeConfig],
  )

  if (!prize) {
    return (
      <div className='p-4 rounded-lg bg-surface border border-border-subtle text-center'>
        <p className='text-xs text-text-tertiary italic'>Select a prize above to preview</p>
      </div>
    )
  }

  const iconUrl = prize.iconUrl ?? PRIZE_ICONS[prize.type]
  const prizeColorClass = PRIZE_COLOR_CLASSES[prize.type] ?? 'text-text-primary'

  return (
    <div className='space-y-2'>
      <span className='text-xs uppercase tracking-wider text-text-tertiary'>{label}</span>

      <div className='prize-preview-card p-4 rounded-lg border-2 relative overflow-hidden' style={themeVars}>
        {/* Celebration header */}
        <div className='text-center mb-3'>
          <Sparkles className='mx-auto text-accent' size={28} aria-hidden='true' />
        </div>

        {/* "You Won!" text */}
        <div className='prize-preview-title text-center text-sm font-bold mb-3'>You Won!</div>

        {/* Prize display */}
        <div className='flex flex-col items-center justify-center gap-2'>
          {iconUrl ? (
            <img
              src={iconUrl}
              alt=''
              aria-hidden='true'
              className='block h-12 w-auto object-contain'
              data-testid='prize-preview-icon'
            />
          ) : (
            <Gift className='text-accent' size={42} aria-hidden='true' />
          )}
          <span
            className={`text-base font-bold uppercase text-center leading-tight prize-label-glow ${prizeColorClass}`}
          >
            {prize.label}
          </span>
        </div>

        {/* Theme indicator */}
        <div className='prize-preview-indicator absolute bottom-1 end-2 text-[10px] opacity-50'>{themeConfig.name}</div>
      </div>

      {/* Prize details */}
      <div className='grid grid-cols-2 gap-2 text-xs'>
        <div className='p-2 rounded bg-surface'>
          <span className='text-text-tertiary'>Type: </span>
          <span className='text-text-primary'>{prize.type}</span>
        </div>
        {prize.amount !== undefined && (
          <div className='p-2 rounded bg-surface'>
            <span className='text-text-tertiary'>Amount: </span>
            <span className='text-text-primary'>{prize.amount.toLocaleString()}</span>
          </div>
        )}
        {prize.freeSpinsCount !== undefined && (
          <div className='p-2 rounded bg-surface'>
            <span className='text-text-tertiary'>Spins: </span>
            <span className='text-text-primary'>{prize.freeSpinsCount}</span>
          </div>
        )}
        {prize.discount !== undefined && (
          <div className='p-2 rounded bg-surface'>
            <span className='text-text-tertiary'>Discount: </span>
            <span className='text-text-primary'>{prize.discount}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
