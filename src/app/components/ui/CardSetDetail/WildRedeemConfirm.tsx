import { AnimatePresence, m as MotionEl } from 'motion/react'
import { Button } from '@/app/components/ui'

export interface WildConfirmCard {
  id: string
  name: string
  frontImage: string
}

interface WildRedeemConfirmProps {
  card: WildConfirmCard | null
  onCancel: () => void
  onConfirm: (cardId: string) => void
}

/** Irreversible Wild Horseshoe redemption confirmation sheet. */
export function WildRedeemConfirm({ card, onCancel, onConfirm }: WildRedeemConfirmProps) {
  return (
    <AnimatePresence>
      {card && (
        <MotionEl.div
          className='pf-set-detail__wild-confirm'
          data-testid='wild-redeem-confirm'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <MotionEl.div
            className='pf-set-detail__wild-confirm-card'
            initial={{ scale: 0.88, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          >
            <img className='pf-set-detail__wild-confirm-art' src={card.frontImage} alt={card.name} draggable={false} />
            <p className='pf-set-detail__wild-confirm-text'>
              Turn this Wild Horseshoe into <strong>{card.name}</strong>?
            </p>
            <div className='pf-set-detail__wild-confirm-actions'>
              <Button data-testid='wild-redeem-cancel' variant='outline-muted' size='md' onClick={onCancel}>
                Cancel
              </Button>
              <Button
                data-testid='wild-redeem-do'
                variant='action'
                size='md'
                onClick={() => {
                  onConfirm(card.id)
                }}
              >
                Confirm
              </Button>
            </div>
          </MotionEl.div>
        </MotionEl.div>
      )}
    </AnimatePresence>
  )
}
