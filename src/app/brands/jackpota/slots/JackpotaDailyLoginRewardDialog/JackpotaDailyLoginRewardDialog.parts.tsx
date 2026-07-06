import { AnimatePresence, m } from 'motion/react'

import type { StreakShieldStripView } from '@/app/components/streak-shield/useStreakShieldStripState'
import type { CoinBurstParticle } from '@/app/components/rewards/coinBurstModel'
import { Button } from '@/app/components/ui/Button'
import { FORGE_TARGET } from '@/app/data/prototypes/streakShield'

import {
  JACKPOTA_DAILY_DAY_REWARD_RIBBON,
  JACKPOTA_DAILY_SHIELD_MEDALLION,
  type JackpotaHeroRewardDisplay,
  type JackpotaUpcomingSectionModel,
} from './JackpotaDailyLoginRewardDialog.model'

interface JackpotaDailyHeaderProps {
  nickname: string
  displayDay: number
}

/**
 * Renders the Jackpota daily-login heading.
 *
 * @param props - Player display name and current reward day.
 * @returns The dialog header.
 */
export function JackpotaDailyHeader({ nickname, displayDay }: JackpotaDailyHeaderProps) {
  return (
    <header className='jpdl__head'>
      <h1 className='jpdl__title'>
        <span className='jpdl__title-main'>{nickname}, you unlocked</span>
        <span className='jpdl__title-accent'>Day {displayDay} Reward</span>
      </h1>
    </header>
  )
}

interface JackpotaStreakShieldPanelProps {
  displayDay: number
  isDayClaimed: boolean
  shield: StreakShieldStripView
}

/**
 * Renders the Jackpota-styled streak shield panel.
 *
 * @param props - Display day, claim state, and resolved streak-shield view.
 * @returns The streak protection panel.
 */
export function JackpotaStreakShieldPanel({ displayDay, isDayClaimed, shield }: JackpotaStreakShieldPanelProps) {
  const forging = shield.state === 'forging'
  const markerCount = forging ? Math.max(0, FORGE_TARGET - Math.max(1, shield.forgeProgress)) : 0
  const dayState = isDayClaimed ? 'Claimed' : 'Ready'

  return (
    <section className='jpdl-progress' aria-label='Streak protection' data-testid='streak-shield-strip'>
      <span className='jpdl-shield__icon-cell' aria-hidden='true'>
        <img className='jpdl-shield__icon' src={JACKPOTA_DAILY_SHIELD_MEDALLION} alt='' draggable={false} />
      </span>
      <span className='jpdl-shield__content'>
        <span className='jpdl-shield__topline'>
          <span className='jpdl-shield__title'>Active Streak Shield - Progress</span>
          {shield.pipsVisible && (
            <span
              className='jpdl-shield__dots'
              data-testid='streak-shield-pips'
              aria-label={`Shield forging: ${String(shield.forgeProgress)} of ${String(FORGE_TARGET)} days`}
            >
              {Array.from({ length: FORGE_TARGET }, (_, index) => (
                <span
                  key={index}
                  className={index < shield.forgeProgress ? 'jpdl-shield__dot--filled' : undefined}
                  aria-hidden='true'
                />
              ))}
            </span>
          )}
        </span>
        <span className='jpdl-shield__status-row'>
          <span className='jpdl-shield__small-icon' aria-hidden='true'>
            <img src={JACKPOTA_DAILY_SHIELD_MEDALLION} alt='' draggable={false} />
          </span>
          <span className={`jpdl-shield__pill${isDayClaimed ? ' jpdl-shield__pill--claimed' : ''}`}>
            Day {displayDay} {dayState}
          </span>
          {Array.from({ length: markerCount }, (_, index) => (
            <span key={index} className='jpdl-shield__marker' aria-hidden='true'>
              <img src={JACKPOTA_DAILY_SHIELD_MEDALLION} alt='' draggable={false} />
            </span>
          ))}
        </span>
        <span
          className='jpdl-shield__status'
          role={shield.state === 'confirm' ? 'status' : undefined}
          data-testid='streak-shield-status'
          data-state={shield.state}
        >
          {shield.statusText}
        </span>
        <span className='jpdl-shield__caption' data-testid='streak-shield-subtitle'>
          {shield.resetPrefix && (
            <span className='jpdl-shield__reset' data-testid='streak-shield-reset-prefix'>
              Streak reset.{' '}
            </span>
          )}
          {shield.dailyFsPending ? (
            <Button
              variant='link'
              className='jpdl-shield__fs-cta'
              data-testid='streak-shield-fs-cta'
              onClick={shield.openFreeSpins}
            >
              Choose a game for your Free Spins
            </Button>
          ) : (
            shield.subtitleText
          )}
        </span>
      </span>
    </section>
  )
}

interface JackpotaHeroRewardSectionProps {
  display: JackpotaHeroRewardDisplay
  isBonus: boolean
  isBursting: boolean
  burstCoins: readonly CoinBurstParticle[]
}

/**
 * Renders the Jackpota hero reward panel and claim burst animation.
 *
 * @param props - Derived hero display state and animation particles.
 * @returns The hero reward section.
 */
export function JackpotaHeroRewardSection({
  display,
  isBonus,
  isBursting,
  burstCoins,
}: JackpotaHeroRewardSectionProps) {
  return (
    <section className={`jpdl-hero${isBonus ? ' jpdl-hero--bonus' : ''}`} data-testid='jpdl-hero'>
      <img
        className='jpdl-hero__ribbon'
        src={JACKPOTA_DAILY_DAY_REWARD_RIBBON}
        alt=''
        aria-hidden='true'
        draggable={false}
      />
      <div className='jpdl-hero__header'>
        <span className='jpdl-hero__label'>{display.label}</span>
        {display.showBoost && <span className='jpdl-hero__boost'>Boosted</span>}
      </div>

      <div className='jpdl-hero__art'>
        <span className='jpdl-hero__stage' aria-hidden='true' />
        <m.img
          className='jpdl-hero__img'
          src={display.imageSrc}
          alt=''
          draggable={false}
          aria-hidden='true'
          animate={isBursting ? { scale: [1, 1.1, 1] } : { scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
        <AnimatePresence>
          {isBursting && (
            <div className='jpdl-hero__burst' aria-hidden='true'>
              {burstCoins.map((coin) => (
                <m.span
                  key={coin.id}
                  className='jpdl-hero__burst-coin'
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.55 }}
                  animate={{ opacity: 0, x: coin.x, y: coin.y, scale: 1.05 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.78, delay: coin.delay, ease: 'easeOut' }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      <p className='jpdl-hero__amount'>
        {display.amount.kind === 'mystery' ? (
          <span className='jpdl-hero__mystery'>{display.amount.label}</span>
        ) : display.amount.kind === 'spins' ? (
          <>
            <span className='jpdl-hero__fs'>{display.amount.spinsText}</span>
            <span className='jpdl-hero__free'>{display.amount.freeText}</span>
          </>
        ) : (
          <>
            <span className='jpdl-hero__gc'>{display.amount.gcText}</span>
            <span className='jpdl-hero__plus'>{display.amount.plusText}</span>
            <span className='jpdl-hero__sc'>{display.amount.scText}</span>
            <span className='jpdl-hero__free'>{display.amount.freeText}</span>
          </>
        )}
      </p>
      <p className='jpdl-hero__note'>{display.note}</p>
    </section>
  )
}

interface JackpotaUpcomingRewardsSectionProps {
  upcoming: JackpotaUpcomingSectionModel
}

/**
 * Renders the Jackpota upcoming-rewards card row.
 *
 * @param props - Derived upcoming-card state and nudge copy.
 * @returns The upcoming rewards section, or null when no cards remain.
 */
export function JackpotaUpcomingRewardsSection({ upcoming }: JackpotaUpcomingRewardsSectionProps) {
  if (upcoming.cards.length === 0) return null

  return (
    <section className='jpdl-up'>
      <span className='jpdl-up__label'>Coming Next</span>
      <div className='jpdl-up__row'>
        {upcoming.cards.map((card, index) => (
          <div
            key={card.day}
            className={`jpdl-up__card${index === 0 ? ' jpdl-up__card--next' : ''}`}
            data-testid={`jpdl-upcoming-${String(card.day)}`}
          >
            <span className='jpdl-up__tag'>{card.tag}</span>
            <img className='jpdl-up__icon' src={card.iconSrc} alt='' aria-hidden='true' />
            <span className='jpdl-up__day'>Day {card.day}</span>
            <span className='jpdl-up__value'>
              <span className={`jpdl-up__reward jpdl-up__reward--primary jpdl-up__reward--${card.rewardKind}`}>
                {card.reward.primary}
              </span>
              {card.reward.secondary && (
                <span className='jpdl-up__reward jpdl-up__reward--sc'>{card.reward.secondary}</span>
              )}
            </span>
          </div>
        ))}
      </div>
      <p className='jpdl__nudge'>{upcoming.nudgeText}</p>
    </section>
  )
}

interface JackpotaDailyActionsProps {
  canClaim: boolean
  canPlayNow: boolean
  onClaim: () => void
  onPlayNow: () => void
  onClose: () => void
}

/**
 * Renders the Jackpota daily-login claim, play-now, and skip actions.
 *
 * @param props - Claim state and action callbacks.
 * @returns The action controls below the reward panel.
 */
export function JackpotaDailyActions({ canClaim, canPlayNow, onClaim, onPlayNow, onClose }: JackpotaDailyActionsProps) {
  return (
    <>
      {canClaim ? (
        <div className='jpdl__claim-wrap'>
          <m.button
            type='button'
            className='jpdl__claim'
            data-testid='jp-daily-login-claim'
            onClick={onClaim}
            whileTap={{ scale: 0.97 }}
          >
            Claim My Prize
          </m.button>
        </div>
      ) : (
        <div className='jpdl__claimed-actions' data-testid='jp-daily-login-claimed'>
          <div className='jpdl__claimed'>Prize added</div>
          {canPlayNow && (
            <m.button
              type='button'
              className='jpdl__claim jpdl__play-now'
              data-testid='jp-daily-login-play-now'
              onClick={onPlayNow}
              whileTap={{ scale: 0.97 }}
            >
              Play now
            </m.button>
          )}
        </div>
      )}

      <m.button
        type='button'
        className='jpdl__skip'
        data-testid='jp-daily-login-skip'
        onClick={onClose}
        whileTap={{ scale: 0.96 }}
      >
        {canClaim ? 'Skip' : 'Close'}
      </m.button>
    </>
  )
}

interface JackpotaDailyLegalFooterProps {
  brandDomain: string
}

/**
 * Renders the Jackpota daily-login legal footer.
 *
 * @param props - Domain used to build policy URLs.
 * @returns The daily-login legal footer.
 */
export function JackpotaDailyLegalFooter({ brandDomain }: JackpotaDailyLegalFooterProps) {
  return (
    <p className='jpdl__legal'>
      <span>No purchase necessary. *SC = Free Sweepstakes Coins.</span>
      <span className='jpdl__legal-links'>
        <a href={`https://${brandDomain}/terms`} target='_blank' rel='noopener noreferrer'>
          Terms of Service
        </a>
        <span>and</span>
        <a href={`https://${brandDomain}/sweepstakes-rules`} target='_blank' rel='noopener noreferrer'>
          Sweepstakes Rules
        </a>
        <span>apply.</span>
      </span>
    </p>
  )
}
