import type { ReactNode } from 'react'
import { AnimatePresence, m as MotionEl } from 'motion/react'
import { Modal } from '@/app/components/ui'
import { RecycleFooter } from './RecycleFooter'
import { WildRedeemConfirm, type WildConfirmCard } from './WildRedeemConfirm'

interface CardSetDetailModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
}

interface CardSetInspectOverlayProps {
  show: boolean
  onDismiss: () => void
}

interface CardSetRecycleFooterPlacementProps {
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

interface CardSetWildConfirmPlacementProps {
  card: WildConfirmCard | null
  onCancel: () => void
  onConfirm: (cardId: string) => void
}

/**
 * Renders the full-screen CardSetDetail modal chrome around the presentation content.
 */
export function CardSetDetailModal({ isOpen, onClose, children }: CardSetDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton
      closeButtonClassName='pf-set-detail__close-btn'
      zIndex={300}
    >
      <Modal.Content className='p-4'>{children}</Modal.Content>
    </Modal>
  )
}

/**
 * Renders the click-catcher used to dismiss an inspected card in normal mode.
 */
export function CardSetInspectOverlay({ show, onDismiss }: CardSetInspectOverlayProps) {
  return (
    <AnimatePresence>
      {show && (
        <MotionEl.div
          data-testid='card-set-detail-dismiss'
          key='inspect-overlay'
          className='pf-set-detail__inspect-overlay'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onDismiss}
        />
      )}
    </AnimatePresence>
  )
}

/**
 * Anchors the recycle footer in the detail modal while preserving its AnimatePresence boundary.
 */
export function CardSetRecycleFooterPlacement({
  isRecycleMode,
  starBalance,
  totalStars,
  totalCards,
  hasRecyclableCards,
  onEnterRecycle,
  onExitRecycle,
  onSelectAll,
  onConfirmRecycle,
}: CardSetRecycleFooterPlacementProps) {
  return (
    <AnimatePresence>
      {(hasRecyclableCards || isRecycleMode) && (
        <RecycleFooter
          isRecycleMode={isRecycleMode}
          starBalance={starBalance}
          totalStars={totalStars}
          totalCards={totalCards}
          hasRecyclableCards={hasRecyclableCards}
          onEnterRecycle={onEnterRecycle}
          onExitRecycle={onExitRecycle}
          onSelectAll={onSelectAll}
          onConfirmRecycle={onConfirmRecycle}
        />
      )}
    </AnimatePresence>
  )
}

/**
 * Anchors the Wild Horseshoe confirmation sheet at the same modal level as the recycle footer.
 */
export function CardSetWildConfirmPlacement({ card, onCancel, onConfirm }: CardSetWildConfirmPlacementProps) {
  return <WildRedeemConfirm card={card} onCancel={onCancel} onConfirm={onConfirm} />
}
