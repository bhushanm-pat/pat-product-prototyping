import { Button } from '@/app/components/ui'
import type { CardSetProgressView } from './CardSetDetail.types'

interface CardSetClaimAreaProps {
  isSetComplete: boolean
  isSetClaimed: boolean
  claimedThisSession: boolean
  isClaiming: boolean
  progress: CardSetProgressView
  onClaimRewards: () => void
}

/**
 * Renders either the claim-rewards action or incomplete-set progress bar below the banner.
 */
export function CardSetClaimArea({
  isSetComplete,
  isSetClaimed,
  claimedThisSession,
  isClaiming,
  progress,
  onClaimRewards,
}: CardSetClaimAreaProps) {
  if (isSetComplete && (!isSetClaimed || claimedThisSession)) {
    return (
      <Button
        data-testid='card-set-detail-play'
        variant='action'
        size='lg'
        fullWidth
        disabled={isClaiming || claimedThisSession}
        onClick={onClaimRewards}
      >
        {claimedThisSession ? 'REWARDS CLAIMED' : 'CLAIM REWARDS'}
      </Button>
    )
  }

  if (!isSetComplete) {
    return (
      <div className='pf-set-detail__progress-bar'>
        <div className='pf-set-detail__progress-fill' style={{ inlineSize: `${String(progress.percent)}%` }} />
        <span className='pf-set-detail__progress-text'>
          {progress.owned}/{progress.total}
        </span>
      </div>
    )
  }

  return null
}

/**
 * Renders the completed-set title once rewards were already claimed before this modal session.
 */
export function CardSetCompletedTitle({ show }: { show: boolean }) {
  return show ? <p className='pf-set-detail__completed-title'>— SET COMPLETED —</p> : null
}

/**
 * Renders the Wild Horseshoe hint shown when a held wild card can fill a missing set card.
 */
export function CardSetWildHint({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <p className='pf-set-detail__wild-hint' data-testid='set-detail-wild-hint'>
      <img src='/assets/images/albums/frontier/wild-horseshoe.webp' alt='' draggable={false} />
      Wild Horseshoe ready — pick a missing card
    </p>
  )
}
