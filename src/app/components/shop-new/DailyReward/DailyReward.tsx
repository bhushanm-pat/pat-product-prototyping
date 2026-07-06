/**
 * DailyReward Component
 *
 * Compact horizontal bar for claiming free daily Gold Coins.
 * Gift icon left, text center, claim button right.
 * Awards 500 GC + 1 Free Sweepstake Coin daily.
 */

import { playAppSound } from '@/app/audio/appAudioManager'
import { buildGameRoute } from '@/app/config/routes'
import { getPlayNowGameCode, PLAY_NOW_BRANDS } from '@/app/data/prototypes/playNowGame'
import { formatGC, getDailyRewardConfig } from '@/app/data/shopNewData'
import { useBrandId, type BrandId } from '@/app/brands'
import { createCoinBurstFan } from '@/app/components/rewards/coinBurstModel'
import { useCountdown } from '@/app/hooks/countdown/useCountdown'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { useShopNewActions, useShopNewDailyReward } from '@/app/stores/offers/useShopNewStore'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './DailyReward.css'

/** Deterministic burst trajectories — fan of coins flying up from the icon. */
const BURST_COINS = createCoinBurstFan({
  count: 10,
  startAngleDeg: -160,
  angleStepDeg: 15.5,
  baseDistance: 52,
  distanceStep: 16,
  distanceCycle: 3,
  yOffset: 14,
  delayStep: 0.022,
})

const DAILY_REWARD_ICON_BY_BRAND: Partial<Record<BrandId, string>> = {
  jackpota: '/assets/images/jackpota/icons/gift_icon_mobile.png',
  megabonanza: '/assets/images/megabonanza/shop/coin_large.webp',
}

/**
 * Renders the Daily Reward mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function DailyReward() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const { dailyRewardClaimed } = useShopNewDailyReward()
  const { claimDailyReward } = useShopNewActions()
  const { addGC, addSC } = useWalletActions()
  const [isShaking, setIsShaking] = useState(false)
  const [isBursting, setIsBursting] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  const config = getDailyRewardConfig()
  const playNowGameCode = useMemo(() => (PLAY_NOW_BRANDS.has(brandId) ? getPlayNowGameCode(brandId) : null), [brandId])

  // Compute next midnight UTC for reset countdown
  const nextResetAt = useMemo(() => {
    if (!dailyRewardClaimed) return null
    const now = new Date()
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0))
    return tomorrow.getTime()
  }, [dailyRewardClaimed])
  const { formatted: resetFormatted } = useCountdown(nextResetAt)

  const handleClaim = useCallback(() => {
    if (dailyRewardClaimed || isShaking) return

    clearTimeouts()
    setIsShaking(true)
    scheduleTimeout(() => {
      const { gc, sc } = claimDailyReward()
      if (gc > 0) addGC(gc)
      if (sc > 0) addSC(sc)
      if (gc > 0 || sc > 0) {
        playAppSound('reward.win')
        setIsBursting(true)
        scheduleTimeout(() => {
          setIsBursting(false)
        }, 900)
      }
      setIsShaking(false)
    }, 300)
  }, [addGC, addSC, claimDailyReward, clearTimeouts, dailyRewardClaimed, isShaking, scheduleTimeout])

  const handlePlayNow = useCallback(() => {
    if (!playNowGameCode) return
    void navigate(buildGameRoute(playNowGameCode, brandId))
  }, [brandId, navigate, playNowGameCode])

  return (
    <m.div
      className='sn-daily'
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
    >
      <m.img
        className='sn-daily__icon'
        src={DAILY_REWARD_ICON_BY_BRAND[brandId] ?? '/assets/images/shop-new/daily-reward-gift.webp'}
        alt='Daily reward gift'
        animate={isShaking ? { x: [0, -4, 4, -4, 4, -2, 2, 0] } : dailyRewardClaimed ? {} : { opacity: [0.7, 1, 0.7] }}
        transition={isShaking ? { duration: 0.3 } : { duration: 2, repeat: Infinity }}
        draggable={false}
      />

      {/* Coin burst payoff on claim */}
      <AnimatePresence>
        {isBursting && !prefersReducedMotion && (
          <div className='sn-daily__burst' aria-hidden='true'>
            {BURST_COINS.map((coin) => (
              <m.span
                key={coin.id}
                className='sn-daily__burst-coin'
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 0, x: coin.x, y: coin.y, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, delay: coin.delay, ease: 'easeOut' }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className='sn-daily__text'>
        {dailyRewardClaimed ? (
          <span className='sn-daily__claimed'>
            Claimed! <span className='sn-daily__nowrap'>+{formatGC(config.gcAmount)} GC</span> +{' '}
            <span className='sn-daily__nowrap'>{String(config.scAmount)} Free SC</span> · Resets in{' '}
            {resetFormatted || '...'}
          </span>
        ) : (
          <>
            <span className='sn-daily__prompt'>Free Daily Reward</span>
            <span className='sn-daily__amounts'>
              <span className='sn-daily__nowrap'>{formatGC(config.gcAmount)} GC</span> +{' '}
              <span className='sn-daily__nowrap'>{String(config.scAmount)} Free SC</span>
            </span>
          </>
        )}
      </div>

      {dailyRewardClaimed ? (
        playNowGameCode ? (
          <m.button
            data-testid='daily-reward-play-now'
            className='sn-daily__btn sn-daily__btn--play'
            whileTap={{ scale: 0.95 }}
            onClick={handlePlayNow}
            aria-label='Play now with your daily reward'
          >
            Play now
          </m.button>
        ) : (
          <div className='sn-daily__check' aria-label='Claimed'>
            OK
          </div>
        )
      ) : (
        <m.button
          data-testid='daily-reward-claim'
          className='sn-daily__btn'
          whileTap={{ scale: 0.95 }}
          onClick={handleClaim}
          disabled={isShaking}
          aria-label={`Claim ${formatGC(config.gcAmount)} Gold Coins and ${String(config.scAmount)} Free Sweepstake Coins`}
        >
          Claim
        </m.button>
      )}
    </m.div>
  )
}
