import { useMemo } from 'react'
import { AnimatePresence, m } from 'motion/react'

import { fadeInUp, springScaleRotate, staggeredFadeInLeft } from '@/app/animations/sharedVariants'
import { Modal } from '@/app/components/ui'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

import { createPurchaseResultConfetti } from './purchaseResultDialogModel'

type PurchaseRewardType = 'GC' | 'SC' | 'FS' | 'XP'

interface PurchaseRewardItem {
  type: PurchaseRewardType
  amount: number
}

interface PurchaseSuccessDialogViewProps {
  isOpen: boolean
  onClose: () => void
  purchasedItems: PurchaseRewardItem[]
  totalSpent: string
  statementBrandLabel: string
  onContinue: () => void
}

interface PurchaseErrorDialogViewProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description: string
  supportUrl: string
}

const successIconVariants = springScaleRotate({ delay: 0.1 })
const contentVariants = fadeInUp({ duration: 0.4, delay: 0.2 })
const itemVariants = staggeredFadeInLeft({ staggerDelay: 0.1, baseDelay: 0.2, duration: 0.3 })
const buttonVariants = fadeInUp({ duration: 0.3, delay: 0.5 })

const rewardLabels: Record<PurchaseRewardType, string> = {
  GC: 'Gold Coins',
  SC: 'Sweepstake Coins',
  FS: 'Free Spins',
  XP: 'XP Points',
}

const rewardIcons: Record<PurchaseRewardType, string> = {
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  FS: '/assets/images/rewards/free-spins.webp',
  XP: '/assets/images/rewards/xp-icon.webp',
}

function Confetti() {
  const particles = useMemo(createPurchaseResultConfetti, [])

  return (
    <div className='absolute inset-0 overflow-hidden pointer-events-none'>
      {particles.map((particle) => (
        <m.div
          key={particle.id}
          className='absolute w-2 h-2 rounded-full'
          style={sx({
            left: `${String(particle.x)}%`,
            top: '-10px',
            backgroundColor: particle.color,
          })}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{
            y: 400,
            opacity: 0,
            rotate: 360,
          }}
          transition={{
            duration: 2,
            delay: particle.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

/**
 * Renders the purchase success modal presentation.
 *
 * @param props - Success modal state, purchased rewards, statement copy, and continue action.
 * @returns The animated purchase success modal markup.
 */
export function PurchaseSuccessDialogView({
  isOpen,
  onClose,
  purchasedItems,
  totalSpent,
  statementBrandLabel,
  onContinue,
}: PurchaseSuccessDialogViewProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={true} closeOnBackdropClick={false}>
      <Modal.Content className='px-4 pt-8 pb-6'>
        {/* Confetti */}
        <AnimatePresence>{isOpen && <Confetti />}</AnimatePresence>

        {/* Success icon */}
        <div className='flex justify-center mb-6'>
          <m.div variants={successIconVariants} initial='hidden' animate='visible' className='relative'>
            {/* Background glow */}
            <div className='absolute inset-0 w-24 h-24 bg-[var(--color-success)]/30 rounded-full blur-xl' />

            {/* Check mark circle */}
            <div className='relative w-24 h-24 rounded-full bg-gradient-to-br from-[var(--color-success)] to-[var(--color-green-600)] flex items-center justify-center'>
              <m.svg
                width='48'
                height='48'
                viewBox='0 0 48 48'
                fill='none'
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <m.path
                  d='M12 24L20 32L36 16'
                  stroke='white'
                  strokeWidth='4'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                />
              </m.svg>
            </div>
          </m.div>
        </div>

        {/* Header */}
        <Modal.Header className='mb-6'>
          <m.h2
            className='text-2xl font-display text-[var(--color-text-primary)]'
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Purchase Complete!
          </m.h2>
          <m.p
            className='mt-1 text-sm text-[var(--color-text-muted)]'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Your items have been added to your account
          </m.p>
        </Modal.Header>

        {/* Purchased items */}
        <div className='mx-2 mb-4 p-4 rounded-xl bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)]'>
          <p className='text-xs text-[var(--color-text-muted)] mb-3'>You received:</p>
          <div className='space-y-3'>
            {purchasedItems.map((item, index) => (
              <m.div
                key={`${item.type}-${String(index)}`}
                custom={index}
                variants={itemVariants}
                initial='hidden'
                animate='visible'
                className='flex items-center justify-between'
              >
                <div className='flex items-center gap-3'>
                  <div className='w-10 h-10 rounded-lg bg-[var(--color-surface-base)] flex items-center justify-center'>
                    <img
                      src={rewardIcons[item.type]}
                      alt={item.type}
                      className='w-6 h-6 object-contain'
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                  <span className='text-sm text-[var(--color-text-secondary)]'>{rewardLabels[item.type]}</span>
                </div>
                <span className='text-base font-bold text-[var(--color-success)]'>+{item.amount.toLocaleString()}</span>
              </m.div>
            ))}
          </div>

          {/* Total spent */}
          <div className='mt-4 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between'>
            <span className='text-xs text-[var(--color-text-muted)]'>Total paid</span>
            <span className='text-sm font-medium text-[var(--color-text-primary)]'>{totalSpent}</span>
          </div>
        </div>

        {/* Bank statement notice (like native) */}
        <m.p
          variants={contentVariants}
          initial='hidden'
          animate='visible'
          className='text-xs text-center text-[var(--color-text-muted)] mb-6 px-4'
        >
          This purchase will appear on your bank statement as &quot;{statementBrandLabel}&quot;
        </m.p>

        {/* Continue button - "Back to Game" like native */}
        <Modal.Footer>
          <m.button
            data-testid='purchase-result-dialog-continue'
            variants={buttonVariants}
            initial='hidden'
            animate='visible'
            onClick={onContinue}
            className={cn(
              'w-full py-4 rounded-xl font-bold text-lg transition-all duration-200',
              'bg-gradient-to-r from-[var(--color-success)] to-[var(--color-green-500)]',
              'text-[var(--color-base-0)] hover:opacity-90 active:scale-98',
            )}
          >
            Back to Game
          </m.button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

/**
 * Renders the purchase error modal presentation.
 *
 * @param props - Error modal state, support URL, copy, and close action.
 * @returns The animated purchase error modal markup.
 */
export function PurchaseErrorDialogView({
  isOpen,
  onClose,
  title,
  description,
  supportUrl,
}: PurchaseErrorDialogViewProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={true} closeOnBackdropClick={true}>
      <Modal.Content className='px-4 pt-8 pb-6'>
        {/* Error icon */}
        <div className='flex justify-center mb-6'>
          <m.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className='relative'
          >
            {/* Background glow */}
            <div className='absolute inset-0 w-20 h-20 bg-[var(--color-error)]/30 rounded-full blur-xl' />

            {/* X mark circle */}
            <div className='relative w-20 h-20 rounded-full bg-gradient-to-br from-[var(--color-error)] to-[var(--color-pink-600)] flex items-center justify-center'>
              <svg width='40' height='40' viewBox='0 0 40 40' fill='none'>
                <path d='M12 12L28 28M28 12L12 28' stroke='white' strokeWidth='4' strokeLinecap='round' />
              </svg>
            </div>
          </m.div>
        </div>

        {/* Header - just title and description like native TextModalTemplate */}
        <Modal.Header className='mb-8'>
          <m.h2
            className='text-2xl font-display text-[var(--color-text-primary)]'
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {title}
          </m.h2>
          <m.p
            className='mt-2 text-sm text-[var(--color-text-muted)] max-w-[280px] mx-auto'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {description}
          </m.p>
        </Modal.Header>

        {/* Single close button - outline style like production TextModalTemplate */}
        <Modal.Footer>
          <m.button
            data-testid='purchase-result-action'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={onClose}
            className={cn(
              'w-full py-4 rounded-xl font-bold text-lg transition-all duration-200',
              'border-2 border-[var(--color-cyan-400)] bg-transparent',
              'text-[var(--color-cyan-400)] hover:bg-[var(--color-cyan-400)]/10 active:scale-98',
            )}
          >
            Understood
          </m.button>

          {/* Contact support text (like production) */}
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className='mt-4 text-sm text-center text-[var(--color-text-muted)]'
          >
            If the issue persists please{' '}
            <m.button
              data-testid='purchase-result-dialog-open'
              type='button'
              onClick={() => window.open(supportUrl, '_blank', 'noopener,noreferrer')}
              className='text-[var(--color-cyan-400)] hover:underline'
            >
              Contact Us
            </m.button>
          </m.p>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}
