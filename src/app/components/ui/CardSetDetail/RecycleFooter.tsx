import { m as MotionEl } from 'motion/react'
import { Button } from '@/app/components/ui'

const STAR_ICON = '/assets/images/icons/star.webp'
const RECYCLE_SPRING = { type: 'spring' as const, stiffness: 400, damping: 22 }

export interface RecycleFooterProps {
  isRecycleMode: boolean
  starBalance: number
  totalStars: number
  totalCards: number
  hasRecyclableCards: boolean
  onEnterRecycle: () => void
  onExitRecycle: () => void
  onSelectAll: () => void
  onConfirmRecycle: () => void
}

/** Bottom action bar for card duplicate recycling. */
export function RecycleFooter({
  isRecycleMode,
  starBalance,
  totalStars,
  totalCards,
  hasRecyclableCards,
  onEnterRecycle,
  onExitRecycle,
  onSelectAll,
  onConfirmRecycle,
}: RecycleFooterProps) {
  if (!hasRecyclableCards && !isRecycleMode) return null

  return (
    <MotionEl.div
      className='pf-recycle__footer'
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      {!isRecycleMode ? (
        <div className='pf-recycle__footer-row'>
          <div>
            <div className='pf-recycle__footer-balance'>
              <img src={STAR_ICON} alt='' draggable={false} />
              <span>{starBalance}</span>
            </div>
            <div className='pf-recycle__footer-balance-label'>Stars</div>
          </div>
          <Button data-testid='card-set-detail-enter-recycle' variant='action' size='md' onClick={onEnterRecycle}>
            Recycle Dupes
          </Button>
        </div>
      ) : (
        <>
          <div className='pf-recycle__footer-row'>
            <button
              data-testid='card-set-detail-select-all'
              type='button'
              className='pf-recycle__pill'
              onClick={onSelectAll}
            >
              Select All
            </button>

            <div className='pf-recycle__preview'>
              <MotionEl.div
                className='pf-recycle__preview-amount'
                key={totalStars}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                transition={RECYCLE_SPRING}
              >
                <img src={STAR_ICON} alt='' draggable={false} />
                {totalStars}
              </MotionEl.div>
              <div className='pf-recycle__footer-balance-label'>Stars</div>
            </div>

            <button
              data-testid='card-set-detail-exit-recycle'
              type='button'
              className='pf-recycle__pill pf-recycle__pill--cancel'
              onClick={onExitRecycle}
            >
              Cancel
            </button>
          </div>

          <Button
            data-testid='card-set-detail-confirm-recycle'
            variant='action'
            size='md'
            fullWidth
            disabled={totalCards === 0}
            onClick={onConfirmRecycle}
            rightIcon={
              <img src={STAR_ICON} alt='' style={{ inlineSize: '16px', blockSize: '16px' }} draggable={false} />
            }
          >
            Recycle {totalCards} Card{totalCards !== 1 ? 's' : ''} → {totalStars}
          </Button>
        </>
      )}
    </MotionEl.div>
  )
}
