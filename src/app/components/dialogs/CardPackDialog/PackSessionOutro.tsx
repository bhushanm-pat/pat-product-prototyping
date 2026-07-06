/**
 * PackSessionOutro
 *
 * "One Away" session outro inside the card pack dialog. Shown once, at the
 * final pack's collect beat, only when the session's draws completed a set
 * or left one exactly one card short. Completed rows claim inline (the
 * album store credits idempotently); one-away rows route to the set detail.
 * Never routes to the shop; sessions without crossings never see it.
 */

import { m, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { useAlbumActions, useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useCardPackActions, useCardPackData, type SetCrossing } from '@/app/stores/cards/useCardPackStore'
import { formatCompact } from '@/app/utils/formatUtils'
import './CardPackDialog.css'

const MAX_ROWS_PER_KIND = 2

interface OutroRowProps {
  crossing: SetCrossing
  index: number
  onViewSet: (crossing: SetCrossing) => void
}

interface CompletedRowProps extends OutroRowProps {
  onClaim: (setId: string) => void
}

function CompletedRow({ crossing, index, onViewSet, onClaim }: CompletedRowProps) {
  const prefersReducedMotion = useReducedMotion()
  const isClaimed = useAlbumStore((s) => s.claimedSets.has(crossing.setId))
  const rewards = useAlbumStore(
    (s) => s.albums.find((a) => a.id === crossing.albumId)?.sets.find((set) => set.id === crossing.setId)?.rewards,
  )

  return (
    <m.div
      data-testid='pack-outro-completed-row'
      className='card-pack-dialog__outro-row card-pack-dialog__outro-row--completed'
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 320, damping: 24 }}
    >
      <span className='card-pack-dialog__outro-icon-wrap card-pack-dialog__outro-icon-wrap--glow'>
        <img src={crossing.setImage} alt='' aria-hidden='true' className='card-pack-dialog__outro-icon' />
      </span>
      <span className='card-pack-dialog__outro-row-main'>
        <span className='card-pack-dialog__outro-set-name'>{crossing.setName}</span>
        {isClaimed ? (
          <span className='card-pack-dialog__outro-claimed'>
            <span className='card-pack-dialog__outro-caption'>Rewards claimed</span>
            {rewards && rewards.length > 0 && (
              <span className='card-pack-dialog__outro-rewards'>
                {rewards.map((reward) => (
                  <span key={reward.type} className='card-pack-dialog__outro-reward'>
                    <img src={reward.icon} alt='' aria-hidden='true' />
                    {formatCompact(reward.amount)} {reward.label}
                  </span>
                ))}
              </span>
            )}
          </span>
        ) : (
          <span className='card-pack-dialog__outro-caption'>Rewards ready</span>
        )}
      </span>
      {isClaimed ? (
        <button
          data-testid='pack-outro-view-set'
          type='button'
          className='card-pack-dialog__outro-link'
          onClick={() => {
            onViewSet(crossing)
          }}
        >
          View set
        </button>
      ) : (
        <button
          data-testid='pack-outro-claim'
          type='button'
          className='card-pack-dialog__outro-claim-btn'
          onClick={() => {
            onClaim(crossing.setId)
          }}
        >
          Claim rewards
        </button>
      )}
    </m.div>
  )
}

function OneAwayRow({ crossing, index, onViewSet }: OutroRowProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <m.div
      data-testid='pack-outro-one-away-row'
      className='card-pack-dialog__outro-row'
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.16 + index * 0.08, duration: 0.25 }}
    >
      <span className='card-pack-dialog__outro-icon-wrap'>
        <img src={crossing.setImage} alt='' aria-hidden='true' className='card-pack-dialog__outro-icon' />
      </span>
      <span className='card-pack-dialog__outro-row-main'>
        <span className='card-pack-dialog__outro-set-name'>{crossing.setName}</span>
        <span className='card-pack-dialog__outro-caption'>1 card away</span>
      </span>
      <button
        data-testid='pack-outro-view-set'
        type='button'
        className='card-pack-dialog__outro-link'
        onClick={() => {
          onViewSet(crossing)
        }}
      >
        View set
      </button>
    </m.div>
  )
}

/**
 * Renders the pack-session outro panel listing completed and one-away sets.
 *
 * @returns JSX for the session outro inside the card pack dialog.
 */
export function PackSessionOutro() {
  const { sessionCrossings } = useCardPackData()
  const { dismissOutro } = useCardPackActions()
  const { claimSetRewards, selectSet } = useAlbumActions()
  const navigate = useNavigate()

  const completed = sessionCrossings.filter((c) => c.kind === 'completed')
  const oneAway = sessionCrossings.filter((c) => c.kind === 'one-away')
  const shownCompleted = completed.slice(0, MAX_ROWS_PER_KIND)
  const shownOneAway = oneAway.slice(0, MAX_ROWS_PER_KIND)
  const overflow = completed.length - shownCompleted.length + (oneAway.length - shownOneAway.length)

  const handleViewSet = (crossing: SetCrossing) => {
    selectSet(crossing.albumId, crossing.setId)
    dismissOutro()
    void navigate('/albums')
  }

  return (
    <div data-testid='pack-outro' className='card-pack-dialog__outro'>
      <h2 className='card-pack-dialog__outro-title'>{completed.length > 0 ? 'Set complete!' : 'Almost there'}</h2>

      <div className='card-pack-dialog__outro-rows'>
        {shownCompleted.map((crossing, i) => (
          <CompletedRow
            key={crossing.setId}
            crossing={crossing}
            index={i}
            onViewSet={handleViewSet}
            onClaim={claimSetRewards}
          />
        ))}
        {shownOneAway.map((crossing, i) => (
          <OneAwayRow key={crossing.setId} crossing={crossing} index={i} onViewSet={handleViewSet} />
        ))}
      </div>

      {overflow > 0 && (
        <p data-testid='pack-outro-overflow' className='card-pack-dialog__outro-overflow'>
          +{overflow} more {overflow === 1 ? 'set is' : 'sets are'} close
        </p>
      )}

      <button
        data-testid='pack-outro-done'
        type='button'
        className='card-pack-dialog__outro-done'
        onClick={dismissOutro}
      >
        Done
      </button>

      <div className='card-pack-dialog__outro-live' role='status' aria-live='polite'>
        Collection update: {completed.length} {completed.length === 1 ? 'set' : 'sets'} completed, {oneAway.length}{' '}
        {oneAway.length === 1 ? 'set' : 'sets'} one card away.
      </div>
    </div>
  )
}
