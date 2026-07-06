/**
 * CoinDropDialog
 *
 * Claim popup for a Coin Drop (manual reward) grant, mirroring the production
 * coins_drop dialog: it pops when a CRM/admin grant lands and when an
 * unclaimed inbox notification is tapped. The player sees the GC/SC amounts
 * and claims them via button click; closing without claiming keeps the drop
 * claimable from the inbox.
 */

import { m, type Variants } from 'motion/react'
import { useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { Modal } from '@/app/components/ui/Modal'
import { getCoinDropImage, type CoinDropSource } from '@/app/data/prototypes/coinDrop'
import {
  useCoinDropActions,
  useCoinDropDialogGrant,
  type CoinDropGrant,
} from '@/app/stores/features/prototypes/useCoinDropStore'

const SOURCE_COPY: Record<CoinDropSource, { eyebrow: string; pendingBody: string }> = {
  crm: {
    eyebrow: 'A gift for you',
    pendingBody: 'The team sent coins straight to your account.',
  },
  admin: {
    eyebrow: 'From player support',
    pendingBody: 'A goodwill credit landed in your account.',
  },
}

const heroVariants: Variants = {
  hidden: { opacity: 0, y: -36, scale: 0.7 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 18 } },
}

const amountVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (index: number) => ({ opacity: 1, y: 0, transition: { delay: 0.12 + index * 0.08 } }),
}

interface AmountRowsProps {
  grant: CoinDropGrant
}

function AmountRows({ grant }: AmountRowsProps) {
  const amounts: Array<{ kind: 'gc' | 'sc'; label: string }> = []
  if (grant.gc > 0) amounts.push({ kind: 'gc', label: `${grant.gc.toLocaleString()} GC` })
  if (grant.sc > 0) amounts.push({ kind: 'sc', label: `${grant.sc.toLocaleString()} SC` })

  return (
    <div className='coin-drop__amounts'>
      {amounts.map((amount, index) => (
        <m.span
          key={amount.kind}
          className={`coin-drop__amount coin-drop__amount--${amount.kind}`}
          variants={amountVariants}
          initial='hidden'
          animate='visible'
          custom={index}
        >
          {amount.label}
        </m.span>
      ))}
    </div>
  )
}

/**
 * Self-contained claim dialog for the Coin Drop prototype; renders nothing
 * while no grant is staged for the active brand.
 *
 * @returns The coins-drop claim modal, or `null` when closed.
 */
export function CoinDropDialog() {
  const brandId = useBrandId()
  const grant = useCoinDropDialogGrant()
  const { claim, dismissDialog } = useCoinDropActions()

  if (!grant || grant.brandId !== brandId) return null

  const claimed = grant.claimedAt !== null
  const copy = SOURCE_COPY[grant.source]
  const title = grant.sc > 0 && grant.gc === 0 ? 'SC Drop!' : 'Coins Drop!'

  return (
    <Modal isOpen onClose={dismissDialog} size='sm' showCloseButton closeOnBackdropClick>
      <Modal.Content className='coin-drop' data-testid='coin-drop-dialog'>
        <m.img
          className='coin-drop__hero'
          src={getCoinDropImage(grant.brandId)}
          alt=''
          variants={heroVariants}
          initial='hidden'
          animate='visible'
        />
        <p className='coin-drop__eyebrow'>{claimed ? 'Claimed' : copy.eyebrow}</p>
        <h2 className='coin-drop__title'>{claimed ? 'Added to your wallet!' : title}</h2>
        <AmountRows grant={grant} />
        <p className='coin-drop__body'>{claimed ? 'Your balance has been updated. Enjoy!' : copy.pendingBody}</p>
        {claimed ? (
          <Button variant='outline' fullWidth data-testid='coin-drop-done' onClick={dismissDialog}>
            Done
          </Button>
        ) : (
          <>
            <Button
              variant='cta'
              fullWidth
              data-testid='coin-drop-claim'
              onClick={() => {
                claim(grant.code)
              }}
            >
              Claim now
            </Button>
            <p className='coin-drop__hint'>You can also claim later from your inbox.</p>
          </>
        )}
      </Modal.Content>
    </Modal>
  )
}
