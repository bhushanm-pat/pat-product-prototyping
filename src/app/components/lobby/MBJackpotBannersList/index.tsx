/**
 * MBJackpotBannersList — MegaBonanza lobby jackpot swimlane
 *
 * Matches production web frontend exactly:
 * @see frontend/b2-megabonanza-ui/src/containers/Jackpots/index.tsx
 * @see frontend/b2-megabonanza-ui/src/containers/Jackpots/components/JackpotItem/index.tsx
 * @see frontend/b2-megabonanza-ui/src/containers/Jackpots/components/JackpotListItem/index.tsx
 * @see frontend/b2-megabonanza-ui/src/containers/Jackpots/components/JackpotFooter/index.tsx
 * @see frontend/b2-megabonanza-ui/src/containers/JackpotBar/components/DropInBadge/index.tsx
 *
 * Layout (mobile, SC mode):
 * 1. Floating mega-jackpot-with-coins.png banner (absolute, -76px)
 * 2. Title: "Win bigger & better prizes!" (#FAC21B, 20px, 700)
 * 3. 2-col grid of JackpotItem cards (hourly, daily, mega spanning 2)
 *    - Cards use gradient border-box technique (#3A3030 → #F7BC13)
 *    - Tier images: {code}-jp-v2.png from CDN
 *    - DropInBadge: "Must drop in MM:SS" (#FAA21A)
 *    - Mega: larger card, last won amount
 * 4. Carousel dots (SC/GC pages)
 * 5. Footer: Terms link (info icon) + Opt-in button (pink)
 */

import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCountdownSeconds } from '@/app/hooks/countdown/useCountdownSeconds'
import { mockMBJackpotData } from './mockMBJackpotData'

const IMG_BASE = 'https://storage.googleapis.com/www.megabonanza.com/megabonanza-images'
const JACKPOT_PROMOTIONS_SC_ROUTE = '/promotions/jackpot'

/**
 * Drifts a jackpot pool upward at a fixed per-second rate so the meter reads
 * live, mirroring production pools fed by real wagers (lobby research:
 * visible ticking meters measurably lift session length and bets —
 * docs/meta/ui/game-lobby.md §7). Deterministic rate, 1s cadence.
 */
function useTickingAmount(baseAmount: number, perSecond: number): number {
  const [amount, setAmount] = useState(baseAmount)

  useEffect(() => {
    setAmount(baseAmount)
    const id = setInterval(() => {
      setAmount((value) => value + perSecond)
    }, 1000)
    return () => {
      clearInterval(id)
    }
  }, [baseAmount, perSecond])

  return amount
}

/** Per-tier SC drift rates — bigger pools climb visibly faster. */
const TIER_DRIFT_PER_SECOND = { hourly: 0.01, daily: 0.07, mega: 0.31 } as const

/**
 * Format seconds to countdown string, removing leading "00:" like production DropInBadge.
 * Production: `(countdown || pendingCountdown).replace(/^00:(\d{2}:\d{2})/, '$1')`
 */
function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  const full = `${pad(h)}:${pad(m)}:${pad(s)}`
  return full.replace(/^00:(\d{2}:\d{2})/, '$1')
}

/**
 * JackpotItem — hourly/daily tier card
 * @see JackpotItem/index.tsx + JackpotItem.module.scss
 * Card: gradient border, 80px height, centered content
 * Content: tier image (75×28) + coin (16×16) + "SC {amount}" (14px 700) + DropInBadge
 */
function JackpotCard({
  tierCode,
  amount,
  driftPerSecond,
  countdownSeconds,
}: {
  tierCode: string
  amount: number
  driftPerSecond: number
  countdownSeconds: number
}) {
  const remaining = useCountdownSeconds(countdownSeconds)
  const liveAmount = useTickingAmount(amount, driftPerSecond)
  const formattedAmount = liveAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div className='mb-jp-item'>
      <img
        src={`${IMG_BASE}/jackpots/${tierCode}-jp-v2.png`}
        alt={`${tierCode} jackpot`}
        className='mb-jp-item__tier-img'
        width={75}
        height={28}
      />
      <div className='mb-jp-item__amount-row'>
        <img src={`${IMG_BASE}/menu/money22.svg?v=4`} alt='SC' className='mb-jp-item__coin' width={16} height={16} />
        <span className='mb-jp-item__amount'>SC&nbsp;{formattedAmount}</span>
      </div>
      <div className='mb-jp-item__drop-in'>
        <span>Must drop within&nbsp;&nbsp;</span>
        <span style={{ width: remaining >= 3600 ? '8ch' : '5ch' }}>{formatCountdown(remaining)}</span>
      </div>
    </div>
  )
}

/**
 * JackpotItem — mega tier card (spans 2 columns)
 * @see JackpotItem/index.tsx .megaJackpot
 * Card: 145px height, span 2, tier image (75×38), coin (24×24), amount (24px)
 * Shows "Last won amount {value}" in #FAA21A
 */
function MegaJackpotCard({ amount, lastWonAmount }: { amount: number; lastWonAmount?: number }) {
  const liveAmount = useTickingAmount(amount, TIER_DRIFT_PER_SECOND.mega)
  const formattedAmount = liveAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const formattedLastWon = lastWonAmount?.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return (
    <div className='mb-jp-item mb-jp-item--mega'>
      <img
        src={`${IMG_BASE}/jackpots/monthly-jp-v2.png`}
        alt='MEGA JACKPOTS'
        className='mb-jp-item__tier-img mb-jp-item__tier-img--mega'
        width={75}
        height={38}
      />
      <div className='mb-jp-item__amount-row'>
        <img
          src={`${IMG_BASE}/menu/money22.svg?v=4`}
          alt='SC'
          className='mb-jp-item__coin mb-jp-item__coin--mega'
          width={24}
          height={24}
        />
        <span className='mb-jp-item__amount mb-jp-item__amount--mega'>SC&nbsp;{formattedAmount}</span>
      </div>
      {formattedLastWon && <span className='mb-jp-item__last-won'>Last won amount {formattedLastWon}</span>}
    </div>
  )
}

/**
 * Renders the MBJackpot Banners List mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const MBJackpotBannersList = () => {
  const [activeSlide, setActiveSlide] = useState(0)
  const data = mockMBJackpotData.SC

  const handleDotClick = useCallback((index: number) => {
    setActiveSlide(index)
  }, [])

  return (
    <section className='mb-jackpot-section'>
      {/* Floating banner — production: Image 320×180, absolute top -76px */}
      <img
        src={`${IMG_BASE}/jackpots/mega-jackpot-with-coins.png`}
        alt='Mega Jackpots'
        className='mb-jackpot-section__banner-img'
        width={320}
        height={180}
      />

      {/* Title — production: t('common.jackpot_swimlame_title') */}
      <div className='mb-jackpot-section__title'>Win bigger &amp; better prizes!</div>

      {/* Grid — production: JackpotsListItem .list, 2-col, gap 10px */}
      <div className='mb-jackpot-grid'>
        <JackpotCard
          tierCode='hourly'
          amount={data.hourly.amount}
          driftPerSecond={TIER_DRIFT_PER_SECOND.hourly}
          countdownSeconds={data.hourly.countdownSeconds}
        />
        <JackpotCard
          tierCode='daily'
          amount={data.daily.amount}
          driftPerSecond={TIER_DRIFT_PER_SECOND.daily}
          countdownSeconds={data.daily.countdownSeconds}
        />
        <MegaJackpotCard amount={data.mega.amount} lastWonAmount={data.mega.lastWonAmount} />
      </div>

      {/* Carousel dots — production: B2Carousel pagination (SC/GC slides) */}
      <div className='mb-jackpot-section__dots'>
        {[0, 1].map((i) => (
          <button
            data-testid='mbjackpot-banners-list-dot-click'
            key={i}
            type='button'
            className={`mb-jackpot-section__dot ${activeSlide === i ? 'mb-jackpot-section__dot--active' : ''}`}
            onClick={() => {
              handleDotClick(i)
            }}
            aria-label={`Jackpot slide ${String(i + 1)}`}
          />
        ))}
      </div>

      {/* Footer — production: JackpotFooter { terms link + opt-in button, flex-end } */}
      <div className='mb-jackpot-section__footer'>
        <Link
          to={JACKPOT_PROMOTIONS_SC_ROUTE}
          className='mb-jackpot-section__terms'
          data-testid='mb-jackpot-terms-link'
        >
          Terms
        </Link>
        <button type='button' className='mb-jackpot-section__optin'>
          SC Opt-in to Mega Jackpots
        </button>
      </div>
    </section>
  )
}
