import { AnimatePresence, m } from 'motion/react'

import type { CoinBurstParticle } from '@/app/components/rewards/coinBurstModel'
import { StreakShieldStrip } from '@/app/components/streak-shield'

import type {
  MBDailyHeroRewardDisplay,
  MBDailyUpcomingCardModel,
  MBDailyUpcomingSectionModel,
} from './MBDailyLoginRewardDialog.model'

interface MBDailyHeaderProps {
  playerName: string
  displayDay: number
  isClaimedView: boolean
}

/**
 * Renders the MegaBonanza daily-login heading.
 *
 * @param props - Player display name, displayed reward day, and claim state.
 * @returns The dialog header.
 */
export function MBDailyHeader({ playerName, displayDay, isClaimedView }: MBDailyHeaderProps) {
  return (
    <header className='mbdl__head'>
      <h1 className='mbdl__title'>
        {isClaimedView ? (
          <>
            Day {displayDay} <span className='mbdl__title-accent'>claimed!</span>
          </>
        ) : (
          <>
            {playerName}, your <span className='mbdl__title-accent'>Day {displayDay}</span> reward!
          </>
        )}
      </h1>
    </header>
  )
}

interface MBDailyNudgeShieldProps {
  nudgeText: string
}

/**
 * Renders the MegaBonanza mystery countdown and streak-shield strip.
 *
 * @param props - Nudge copy derived from the current reward day.
 * @returns The nudge and streak-shield presentation.
 */
export function MBDailyNudgeShield({ nudgeText }: MBDailyNudgeShieldProps) {
  return (
    <>
      <p className='mbdl__nudge'>{nudgeText}</p>
      <StreakShieldStrip />
    </>
  )
}

interface MBDailyHeroRewardSectionProps {
  display: MBDailyHeroRewardDisplay
  isBonus: boolean
  isBursting: boolean
  burstCoins: readonly CoinBurstParticle[]
}

/**
 * Renders the MegaBonanza hero reward panel and coin-burst animation.
 *
 * @param props - Derived hero display state and animation particles.
 * @returns The hero reward section.
 */
export function MBDailyHeroRewardSection({ display, isBonus, isBursting, burstCoins }: MBDailyHeroRewardSectionProps) {
  return (
    <section className={`mbdl-hero${isBonus ? ' mbdl-hero--bonus' : ''}`} data-testid='mbdl-hero'>
      {display.showBonusPill && <span className='mbdl-hero__pill'>2x Bonus Today</span>}

      <div className='mbdl-hero__art'>
        <span className='mbdl-hero__glow' aria-hidden='true' />
        <m.img
          className='mbdl-hero__img'
          src={display.imageSrc}
          alt=''
          draggable={false}
          aria-hidden='true'
          animate={isBursting ? { scale: [1, 1.12, 1] } : { scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
        <AnimatePresence>
          {isBursting && (
            <div className='mbdl-hero__burst' aria-hidden='true'>
              {burstCoins.map((coin) => (
                <m.span
                  key={coin.id}
                  className='mbdl-hero__burst-coin'
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                  animate={{ opacity: 0, x: coin.x, y: coin.y, scale: 1.1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, delay: coin.delay, ease: 'easeOut' }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      <p className='mbdl-hero__amount'>
        {display.amount.kind === 'mystery' ? (
          <span className='mbdl-hero__mystery'>{display.amount.label}</span>
        ) : (
          <>
            <span className='mbdl-hero__gc'>{display.amount.gcText}</span>
            <span className='mbdl-hero__plus'>{display.amount.plusText}</span>
            <span className='mbdl-hero__sc'>{display.amount.scText}</span>
            <span className='mbdl-hero__free'>{display.amount.freeText}</span>
          </>
        )}
      </p>
      {display.note && <p className='mbdl-hero__note'>{display.note}</p>}
    </section>
  )
}

interface MBDailyUpcomingCardProps {
  card: MBDailyUpcomingCardModel
}

/** Renders a single upcoming-day card in the MegaBonanza coming-up row. */
function MBDailyUpcomingCard({ card }: MBDailyUpcomingCardProps) {
  return (
    <div className='mbdl-up__card' data-testid={`mbdl-upcoming-${String(card.day)}`}>
      <span className='mbdl-up__lock' aria-hidden='true'>
        <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
          <rect x='4' y='11' width='16' height='9' rx='2' />
          <path d='M8 11V8a4 4 0 0 1 8 0v3' />
        </svg>
      </span>
      {card.isBonus && <span className='mbdl-up__badge'>BONUS</span>}
      <img className='mbdl-up__coin' src={card.iconSrc} alt='' aria-hidden='true' />
      <span className='mbdl-up__day'>Day {card.day}</span>
      {card.isMystery ? (
        <span className='mbdl-up__gc'>{card.gcText}</span>
      ) : (
        <>
          <span className='mbdl-up__gc'>{card.gcText}</span>
          {card.scText && <span className='mbdl-up__sc'>{card.scText}</span>}
        </>
      )}
    </div>
  )
}

interface MBDailyUpcomingRewardsSectionProps {
  upcoming: MBDailyUpcomingSectionModel
}

/**
 * Renders the MegaBonanza upcoming-rewards card row.
 *
 * @param props - Derived upcoming-card state.
 * @returns The upcoming rewards section, or null when no cards remain.
 */
export function MBDailyUpcomingRewardsSection({ upcoming }: MBDailyUpcomingRewardsSectionProps) {
  if (upcoming.cards.length === 0) return null

  return (
    <section className='mbdl-up'>
      <span className='mbdl-up__label'>Coming up</span>
      <div className='mbdl-up__row'>
        {upcoming.cards.map((card) => (
          <MBDailyUpcomingCard key={card.day} card={card} />
        ))}
      </div>
    </section>
  )
}

interface MBDailyActionsProps {
  canClaim: boolean
  canPlayNow: boolean
  onClaim: () => void
  onPlayNow: () => void
  onClose: () => void
}

/**
 * Renders the MegaBonanza daily-login claim, play-now, and skip actions.
 *
 * @param props - Claim state and action callbacks.
 * @returns The action controls below the reward panel.
 */
export function MBDailyActions({ canClaim, canPlayNow, onClaim, onPlayNow, onClose }: MBDailyActionsProps) {
  return (
    <>
      {canClaim ? (
        <m.button
          type='button'
          className='mbdl__claim'
          data-testid='mb-daily-login-claim'
          onClick={onClaim}
          whileTap={{ scale: 0.97 }}
        >
          <span className='mbdl__claim-label'>Claim Now</span>
        </m.button>
      ) : (
        <div className='mbdl__claimed-actions' data-testid='mb-daily-login-claimed'>
          <div className='mbdl__claimed'>
            <span className='mbdl__claimed-check' aria-hidden='true'>
              ✓
            </span>
            Daily coins added
          </div>
          {canPlayNow && (
            <m.button
              type='button'
              className='mbdl__claim mbdl__play-now'
              data-testid='mb-daily-login-play-now'
              onClick={onPlayNow}
              whileTap={{ scale: 0.97 }}
            >
              <span className='mbdl__claim-label'>Play now</span>
            </m.button>
          )}
        </div>
      )}

      <m.button
        type='button'
        className='mbdl__skip'
        data-testid='mb-daily-login-skip'
        onClick={onClose}
        whileTap={{ scale: 0.96 }}
      >
        {canClaim ? 'Skip' : 'Close'}
      </m.button>
    </>
  )
}

interface MBDailyLegalFooterProps {
  brandDomain: string
}

/**
 * Renders the MegaBonanza daily-login legal footer.
 *
 * @param props - Domain used to build policy URLs.
 * @returns The daily-login legal footer.
 */
export function MBDailyLegalFooter({ brandDomain }: MBDailyLegalFooterProps) {
  return (
    <p className='mbdl__legal'>
      *SC = Free Sweepstake Coins.{' '}
      <a href={`https://${brandDomain}/terms`} target='_blank' rel='noopener noreferrer'>
        Terms of Service
      </a>{' '}
      and{' '}
      <a href={`https://${brandDomain}/sweepstakes-rules`} target='_blank' rel='noopener noreferrer'>
        Sweepstakes Rules
      </a>{' '}
      apply.
    </p>
  )
}
