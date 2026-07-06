import { Check, LoaderCircle } from 'lucide-react'
import { useMemo } from 'react'
import { m, type Variants } from 'motion/react'
import { Modal } from '@/app/components/ui'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'
import {
  WELCOME_BONUS_CONFIG,
  createWelcomeSparkles,
  type LegalLink,
  type WelcomeBonusSegment,
} from './welcomeModalModel'

const logoVariants: Variants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 150,
      damping: 12,
      delay: 0.1,
    },
  },
}

const contentVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: 0.3 },
  },
}

const bonusItemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 15 },
  },
}

const buttonVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.6, duration: 0.3 },
  },
}

const CURRENCY_GUIDE_TYPES = ['GC', 'SC'] as const

const CURRENCY_GUIDE_COPY: Record<(typeof CURRENCY_GUIDE_TYPES)[number], string> = {
  GC: 'Play for fun! Use GC on all games just for entertainment.',
  SC: 'Win prizes! SC can be redeemed for real cash prizes.',
}

interface WelcomeModalContentProps {
  brandAbbrev: string
  brandLabel: string
  bonusSegments: WelcomeBonusSegment[]
  isLoading: boolean
  legalLinks: LegalLink[]
  onGetStarted: () => void
  onRulesAcceptedChange: (accepted: boolean) => void
  rulesAccepted: boolean
}

/** Renders the presentational sections for the welcome modal. */
export function WelcomeModalContent({
  brandAbbrev,
  brandLabel,
  bonusSegments,
  isLoading,
  legalLinks,
  onGetStarted,
  onRulesAcceptedChange,
  rulesAccepted,
}: WelcomeModalContentProps) {
  return (
    <Modal.Content className='px-4 pt-8 pb-6'>
      <m.div variants={contentVariants} initial='hidden' animate='visible'>
        <WelcomeSparkles />
      </m.div>

      <WelcomeLogo brandAbbrev={brandAbbrev} />
      <WelcomeHeader brandLabel={brandLabel} />
      <WelcomeBonusSummary bonusSegments={bonusSegments} />
      <CurrencyGuide />
      <RulesAcceptanceCheckbox rulesAccepted={rulesAccepted} onRulesAcceptedChange={onRulesAcceptedChange} />
      <LegalLinks legalLinks={legalLinks} />
      <WelcomeFooterButton isLoading={isLoading} onGetStarted={onGetStarted} rulesAccepted={rulesAccepted} />
    </Modal.Content>
  )
}

function WelcomeSparkles() {
  const sparkles = useMemo(createWelcomeSparkles, [])

  return (
    <div className='absolute inset-0 overflow-hidden pointer-events-none'>
      {sparkles.map((sparkle) => (
        <m.div
          key={`sparkle-${String(sparkle.id)}`}
          className='absolute w-1 h-1 rounded-full bg-[var(--color-gold)]'
          style={sx({
            left: sparkle.left,
            top: sparkle.top,
          })}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1.5, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: sparkle.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

function WelcomeLogo({ brandAbbrev }: { brandAbbrev: string }) {
  return (
    <div className='flex justify-center mb-6'>
      <m.div variants={logoVariants} initial='hidden' animate='visible' className='relative'>
        <div className='absolute inset-0 w-28 h-28 bg-gradient-to-br from-[var(--color-cyan-400)] to-[var(--color-pink-500)] rounded-full blur-2xl opacity-50' />
        <div className='relative w-28 h-28 rounded-full bg-gradient-to-br from-[var(--color-base-10)] to-[var(--color-base-0)] border-4 border-[var(--color-cyan-400)] flex items-center justify-center shadow-2xl'>
          <div className='text-center'>
            <span className='text-3xl font-display text-[var(--color-cyan-400)]'>{brandAbbrev}</span>
          </div>
        </div>
      </m.div>
    </div>
  )
}

function WelcomeHeader({ brandLabel }: { brandLabel: string }) {
  return (
    <Modal.Header className='mb-4'>
      <m.div variants={contentVariants} initial='hidden' animate='visible'>
        <p className='text-base text-[var(--color-text-muted)]'>Welcome to</p>
        <h2 className='text-3xl font-display text-[var(--color-cyan-400)]'>{brandLabel}</h2>
      </m.div>
    </Modal.Header>
  )
}

function WelcomeBonusSummary({ bonusSegments }: { bonusSegments: WelcomeBonusSegment[] }) {
  if (bonusSegments.length === 0) return null

  return (
    <m.div variants={contentVariants} initial='hidden' animate='visible' className='mb-5'>
      <p className='text-center text-[var(--color-text-secondary)]'>
        Get started with{' '}
        {bonusSegments.map((bonus) => (
          <span key={bonus.id}>
            <span className='font-bold' style={sx({ color: bonus.color })}>
              {bonus.amountLabel} {bonus.type}
            </span>
            {bonus.separator}
          </span>
        ))}
        !
      </p>
    </m.div>
  )
}

function CurrencyGuide() {
  return (
    <m.div
      className='mb-5 p-4 rounded-2xl bg-gradient-to-br from-[var(--color-base-10)] to-[var(--color-base-5)] border border-[var(--color-border-subtle)]'
      variants={contentVariants}
      initial='hidden'
      animate='visible'
    >
      <div className='grid grid-cols-2 gap-4'>
        {CURRENCY_GUIDE_TYPES.map((type) => (
          <CurrencyGuideItem key={type} type={type} />
        ))}
      </div>
    </m.div>
  )
}

function CurrencyGuideItem({ type }: { type: (typeof CURRENCY_GUIDE_TYPES)[number] }) {
  const config = WELCOME_BONUS_CONFIG[type]

  return (
    <m.div variants={bonusItemVariants} className='flex flex-col items-center text-center'>
      <div className='w-12 h-12 rounded-full bg-[var(--color-surface-base)] flex items-center justify-center mb-2'>
        <img
          src={config.icon}
          alt={config.label}
          className='w-8 h-8 object-contain'
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      </div>
      <span className='text-sm font-bold mb-1' style={sx({ color: config.color })}>
        {config.label}
      </span>
      <span className='text-xs text-[var(--color-text-muted)] leading-snug'>{CURRENCY_GUIDE_COPY[type]}</span>
    </m.div>
  )
}

function RulesAcceptanceCheckbox({
  onRulesAcceptedChange,
  rulesAccepted,
}: {
  onRulesAcceptedChange: (accepted: boolean) => void
  rulesAccepted: boolean
}) {
  return (
    <m.div variants={contentVariants} initial='hidden' animate='visible' className='mb-4 px-2'>
      <label className='flex items-start gap-3 cursor-pointer'>
        <div className='relative flex-shrink-0 mt-0.5'>
          <input
            type='checkbox'
            checked={rulesAccepted}
            onChange={(event) => {
              onRulesAcceptedChange(event.target.checked)
            }}
            className='sr-only'
          />
          <div
            className={cn(
              'w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200',
              rulesAccepted
                ? 'bg-[var(--color-cyan-400)] border-[var(--color-cyan-400)]'
                : 'bg-transparent border-[var(--color-border-default)]',
            )}
          >
            {rulesAccepted ? (
              <Check size={12} strokeWidth={3} className='text-[var(--color-base-100)]' aria-hidden='true' />
            ) : null}
          </div>
        </div>
        <span className='text-sm text-[var(--color-text-secondary)] leading-snug'>
          I am at least 18 years old and agree to the rules and terms of service
        </span>
      </label>
    </m.div>
  )
}

function LegalLinks({ legalLinks }: { legalLinks: LegalLink[] }) {
  return (
    <m.div
      variants={contentVariants}
      initial='hidden'
      animate='visible'
      className='flex flex-wrap justify-center gap-x-4 gap-y-1 mb-6'
    >
      {legalLinks.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target='_blank'
          rel='noopener noreferrer'
          className='text-xs text-[var(--color-cyan-400)] hover:underline'
        >
          {link.label}
        </a>
      ))}
    </m.div>
  )
}

function WelcomeFooterButton({
  isLoading,
  onGetStarted,
  rulesAccepted,
}: {
  isLoading: boolean
  onGetStarted: () => void
  rulesAccepted: boolean
}) {
  return (
    <Modal.Footer>
      <m.button
        data-testid='welcome-modal-get-started'
        variants={buttonVariants}
        initial='hidden'
        animate='visible'
        onClick={onGetStarted}
        disabled={!rulesAccepted || isLoading}
        className={cn(
          'w-full py-4 rounded-xl font-bold text-lg transition-all duration-200',
          rulesAccepted && !isLoading
            ? 'bg-gradient-to-r from-[var(--color-cyan-500)] to-[var(--color-cyan-400)] text-[var(--color-base-0)] hover:opacity-90 active:scale-98'
            : 'bg-[var(--color-base-20)] text-[var(--color-text-muted)] cursor-not-allowed',
          'shadow-lg shadow-[var(--color-cyan-500)]/30',
        )}
      >
        {isLoading ? (
          <span className='flex items-center justify-center gap-2'>
            <LoaderCircle size={20} className='animate-spin' aria-hidden='true' />
            Loading...
          </span>
        ) : (
          'Start Playing'
        )}
      </m.button>
      <m.p
        variants={contentVariants}
        initial='hidden'
        animate='visible'
        className='mt-3 text-xs text-center text-[var(--color-text-muted)]'
      >
        No purchase necessary to play or win.
      </m.p>
    </Modal.Footer>
  )
}
