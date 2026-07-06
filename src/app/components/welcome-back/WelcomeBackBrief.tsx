import { m } from 'motion/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { FramedAvatar, useMyAvatarSrc } from '@/app/components/series-frames'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { INVITE_FLOURISH_IMAGE } from '@/app/data/prototypes/styleSeries'
import {
  buildDigest,
  formatAbsence,
  RETURN_GIFT_GC,
  type WelcomeBackDigestRow,
} from '@/app/data/prototypes/welcomeBack'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { useLastGameReentryForBrand } from '@/app/stores/features/useLastGameReentryStore'
import { useLotteryDialogState, useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { isStyleSeriesSupported } from '@/app/data/prototypes/styleSeries'
import { useStyleSeriesActions, useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useEquippedFrame } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useWelcomeBackActions, useWelcomeBackEpisode } from '@/app/stores/features/prototypes/useWelcomeBackStore'

/**
 * One-shot return brief: replaces the lobby rail stack for a lapsed player's
 * first visit back. Past-tense absence line, real-event digest rows that ARE
 * the routes (R3), a flat one-tap GC gift, and an explicit quiet dismiss.
 */
export function WelcomeBackBrief() {
  const brandId = useBrandId()
  const brand = useBrand()
  const navigate = useNavigate()
  const episode = useWelcomeBackEpisode(brandId)
  const { claimGift, resolve } = useWelcomeBackActions()
  const { openDialog: openSeriesDialog, openCeremony } = useStyleSeriesActions()
  const { openDialog } = useDialogActions()
  const { open: openLotteryDialog } = useLotteryDialogState()
  const lastGame = useLastGameReentryForBrand(brandId)
  const bonusClaimable = useDailyBonusStore((state) => state.canClaim)
  const seriesState = useStyleSeriesStore((state) => state.brands[brandId])
  const drawHistory = useLotteryStore((state) => state.drawHistory)
  const avatarSrc = useMyAvatarSrc()
  const equippedFrame = useEquippedFrame()

  const digest = useMemo(
    () =>
      episode
        ? buildDigest({
            brandId,
            windowStartMs: episode.windowStartMs,
            episodeCreatedMs: episode.id,
            drawHistory,
            seriesState,
            seriesSupported: isStyleSeriesSupported(brandId),
          })
        : [],
    [episode, brandId, drawHistory, seriesState],
  )

  if (!episode) return null

  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  const handleRow = (row: WelcomeBackDigestRow) => {
    resolve(brandId)
    if (row.kind === 'series-results') {
      openCeremony()
    } else if (row.kind === 'series-invite') {
      openSeriesDialog('week')
    } else {
      openLotteryDialog()
    }
  }

  return (
    <section className='welcome-back' data-testid='welcome-back-brief' aria-label='Welcome back'>
      <img src={INVITE_FLOURISH_IMAGE} alt='' className='welcome-back__flourish' draggable={false} />
      <Button
        type='button'
        variant='ghost'
        size='xs'
        className='welcome-back__dismiss'
        data-testid='welcome-back-dismiss'
        aria-label='Dismiss welcome back'
        onClick={() => {
          resolve(brandId)
        }}
      >
        Dismiss
      </Button>

      <div className='welcome-back__head'>
        <FramedAvatar src={avatarSrc} frameId={equippedFrame} size={44} />
        <div className='welcome-back__head-copy'>
          <h2 className='welcome-back__title'>Welcome back</h2>
          <p className='welcome-back__absence' data-testid='welcome-back-absence'>
            {formatAbsence(episode.absenceDays)} Good to see you.
          </p>
        </div>
      </div>

      {episode.claimed ? (
        <m.p
          className='welcome-back__claimed'
          data-testid='welcome-back-claimed'
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          +{RETURN_GIFT_GC.toLocaleString()} GC added — welcome-back gift
        </m.p>
      ) : (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='welcome-back-btn welcome-back-btn--primary welcome-back__claim'
          data-testid='welcome-back-claim'
          onClick={() => {
            claimGift(brandId)
          }}
        >
          Claim {RETURN_GIFT_GC.toLocaleString()} GC gift
        </Button>
      )}

      {digest.length > 0 ? (
        <div className='welcome-back__digest' aria-label='While you were away'>
          <p className='welcome-back__digest-title'>While you were away</p>
          {digest.map((row) => (
            <button
              key={row.id}
              type='button'
              className='welcome-back__row'
              data-testid={`welcome-back-row-${row.kind}`}
              onClick={() => {
                handleRow(row)
              }}
            >
              <img src={row.emblem} alt='' draggable={false} />
              <span className='welcome-back__row-copy'>
                <span className='welcome-back__row-title'>{row.title}</span>
                <span className='welcome-back__row-detail'>{row.detail}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className='welcome-back__routes'>
        {lastGame ? (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='welcome-back-btn welcome-back-btn--secondary'
            data-testid='welcome-back-resume'
            onClick={() => {
              resolve(brandId)
              void navigate(buildGameRoute(lastGame.game.code, brandId))
            }}
          >
            <img
              src={lastGame.game.thumbnailPath ?? `${thumbnailBasePath}/${lastGame.game.code}.webp`}
              alt=''
              className='welcome-back__resume-thumb'
              draggable={false}
              onError={(event) => {
                event.currentTarget.src = brand.logo
              }}
            />
            Resume {lastGame.game.title}
          </Button>
        ) : null}
        {bonusClaimable ? (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='welcome-back-btn welcome-back-btn--secondary'
            data-testid='welcome-back-bonus'
            onClick={() => {
              resolve(brandId)
              openDialog('dailyBonus')
            }}
          >
            Daily bonus ready
          </Button>
        ) : null}
      </div>
    </section>
  )
}
