import { Modal } from '@/app/components/ui/Modal/Modal'

import './ShopLegalInfoDialog.css'

export type ShopLegalTopic = 'terms' | 'sweepstake-rules' | 'responsible-play' | 'no-purchase'

interface ShopLegalInfoDialogProps {
  topic: ShopLegalTopic | null
  brandLabel: string
  onClose: () => void
}

const TOPIC_COPY: Record<
  ShopLegalTopic,
  {
    eyebrow: string
    title: string
    body: string[]
  }
> = {
  terms: {
    eyebrow: 'Account terms',
    title: 'Terms of Service',
    body: [
      'Gold Coins are for entertainment play and have no cash value.',
      'Free Sweepstake Coins are promotional entries for SC-mode sweepstakes games where available.',
      'Purchases, redemptions, eligibility, and account rules are governed by the full Terms of Service.',
    ],
  },
  'sweepstake-rules': {
    eyebrow: 'Sweepstakes',
    title: 'Sweepstake Rules',
    body: [
      'No purchase is required to receive or use Free Sweepstake Coins.',
      'Eligible players can request Free SC through the alternate method of entry.',
      'SC-mode winnings can be redeemed for prizes only where sweepstakes play and redemption are available.',
    ],
  },
  'responsible-play': {
    eyebrow: 'Player safety',
    title: 'Responsible Play',
    body: [
      'Use account tools to manage play reminders, breaks, and purchase habits.',
      'Pause and contact support if play no longer feels recreational.',
      'This mock keeps player-safety information visible without leaving the shop flow.',
    ],
  },
  'no-purchase': {
    eyebrow: 'Free entry',
    title: 'No Purchase Necessary',
    body: [
      'Gold Coin purchases are optional and are not required for sweepstakes entry.',
      'Free SC can be included with eligible packages and can also be requested by mail.',
      'See Sweepstake Rules for the alternate method of entry and eligibility details.',
    ],
  },
}

/**
 * Compact legal-information dialog for shop footer controls.
 *
 * Keeps footer links useful inside the mock without pretending full legal pages exist.
 */
export function ShopLegalInfoDialog({ topic, brandLabel, onClose }: ShopLegalInfoDialogProps) {
  const content = topic ? TOPIC_COPY[topic] : null

  return (
    <Modal
      isOpen={Boolean(content)}
      onClose={onClose}
      size='sm'
      showCloseButton
      closeOnBackdropClick
      closeOnEscape
      backdropClassName='sn-legal-modal__backdrop'
      closeButtonClassName='sn-legal-modal__x'
    >
      <Modal.Content className='sn-legal-modal'>
        {content && (
          <>
            <Modal.Header className='sn-legal-modal__header'>
              <span className='sn-legal-modal__eyebrow'>{content.eyebrow}</span>
              <h2 className='sn-legal-modal__title'>{content.title}</h2>
              <p className='sn-legal-modal__brand'>{brandLabel}</p>
            </Modal.Header>
            <div className='sn-legal-modal__body'>
              {content.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <Modal.Footer className='sn-legal-modal__footer'>
              <button type='button' className='sn-legal-modal__close' data-testid='shop-legal-close' onClick={onClose}>
                Got it
              </button>
            </Modal.Footer>
          </>
        )}
      </Modal.Content>
    </Modal>
  )
}

export default ShopLegalInfoDialog
