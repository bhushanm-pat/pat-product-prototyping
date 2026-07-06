/**
 * CreatorProfileStats Component
 *
 * Displays creator statistics: Followers, Referrals, and Referral Link with copy button.
 * Matches production: frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorProfilePage/components/ProfileStats/
 *
 * @example
 * ```tsx
 * <CreatorProfileStats
 *   creator={mockCreator}
 * />
 * ```
 */

import type { HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { logger } from '@/shared/logger'
import { Button } from '@/app/components/ui'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'
import type { Creator } from '@/app/types/creator'
import { writeClipboardText } from '@/app/utils/clipboard'
import '@/app/styles/creator/creator-profile.css'

export interface CreatorProfileStatsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Creator data */
  creator: Creator
}

/**
 * StatBlock - Individual stat display (matches production StatBlock component)
 */
function StatBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className='creator-stat-block'>
      <span className='creator-stat-block__label'>{label}</span>
      <span className='creator-stat-block__value'>{value}</span>
    </div>
  )
}

/**
 * Generate the creator's share/referral URL
 */
function generateCreatorShareUrl(creator: Creator): string {
  // Match production: generateCreatorShareUrl utility
  return `https://www.playfame.com/${creator.handle.replace('@', '')}`
}

/**
 * CreatorProfileStats displays follower, referral counts and referral link.
 * Matches production ProfileStats component.
 */
export const CreatorProfileStats = ({
  ref,
  creator,
  className,
  ...props
}: CreatorProfileStatsProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const { isActive: isCopied, activate: showCopied } = useTemporaryFlag({ durationMs: 2000 })
  const shareUrl = generateCreatorShareUrl(creator)

  const handleCopy = () => {
    void writeClipboardText(shareUrl).then((copied) => {
      if (!copied) {
        logger.warn('[Mock] Copy to clipboard failed')
        return
      }
      showCopied()
    })
  }

  return (
    <div ref={ref} className={cn('creator-profile-stats', className)} {...props}>
      <StatBlock label='Followers' value={creator.followersCount ?? 0} />
      <StatBlock label='Referrals' value={creator.referralsCount ?? 0} />

      <div className='creator-referral-block'>
        <div className='creator-referral-block__content'>
          <span className='creator-referral-block__label'>Referral Link</span>
          <span className='creator-referral-block__link'>{shareUrl}</span>
        </div>
        <Button data-testid='creator-profile-stats-copy' variant='outline' size='sm' onClick={handleCopy}>
          {isCopied ? '✓ Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  )
}

CreatorProfileStats.displayName = 'CreatorProfileStats'

export default CreatorProfileStats
