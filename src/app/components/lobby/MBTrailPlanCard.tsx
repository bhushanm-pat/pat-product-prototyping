/**
 * MBTrailPlanCard — the MegaBonanza lobby's organizing meta card.
 *
 * One card, four time horizons: what is worth doing TODAY, what is coming
 * THIS WEEK, where the player stands in the loyalty PERIOD, and where the
 * SEASON stands. Every line derives from authored feature state (daily
 * reward, trail meter, town event windows, loyalty XP, album progress) and
 * deep-links into the owning feature — the card grants nothing itself and
 * never references purchases. It is the index over the meta suite, not a
 * replacement for any surface beneath it.
 */

import { useNavigate } from 'react-router-dom'
import { useBrandId } from '@/app/brands'
import { useLiveTownEvent } from '@/app/components/frontier-trail'
import { formatSeasonEnd, formatStart } from '@/app/components/frontier-trail/promoFormat'
import { buildBrandedPath, buildGameRoute } from '@/app/config/routes'
import { calculateProgressPercentage, getLevelByXP, getNextLevel } from '@/app/data/loyaltyLevels'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { getPlayNowGameCode } from '@/app/data/prototypes/playNowGame'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum, useAlbumProgress } from '@/app/stores/albums/useAlbumStore'
import { useCardPackQueueCount } from '@/app/stores/cards/useCardPackStore'
import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { useTrailMeterData } from '@/app/stores/features/prototypes/useTrailMeterStore'
import { getUpcomingPromos } from '@/shared/gamification/albumPromos'

interface PlanRow {
  horizon: string
  testId: string
  text: string
  onGo: () => void
}

/** Renders the MB lobby plan card: today / this week / period / season. */
export function MBTrailPlanCard() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const album = useActiveAlbum()
  const supported = isFrontierTrailSupported(brandId)
  const progress = useAlbumProgress(album?.id ?? '')
  const { nowMs } = useCurrentTime({ enabled: supported })
  const { canClaim, currentStreak } = useDailyBonusData()
  const { ticks, target, isCapped } = useTrailMeterData()
  const packCount = useCardPackQueueCount()
  const liveEvent = useLiveTownEvent()
  const promos = usePromoSchedule()
  const { xp } = useLoyaltyData()
  const { openDialog } = useDialogActions()

  if (!supported || !album) return null

  const goJournal = () => void navigate(buildBrandedPath('/albums', brandId))
  const goPromotions = () => void navigate(buildBrandedPath('/promotions', brandId))
  const goPlay = () => {
    const gameCode = getPlayNowGameCode(brandId)
    if (gameCode) void navigate(buildGameRoute(gameCode, brandId))
  }

  // Today: the single highest-value action, first match wins.
  const meterRemaining = target - ticks
  const today: PlanRow = canClaim
    ? {
        horizon: 'Today',
        testId: 'trail-plan-today',
        text: `Claim your Day ${String(currentStreak)} reward`,
        onGo: () => {
          openDialog('dailyBonus')
        },
      }
    : packCount > 0
      ? {
          horizon: 'Today',
          testId: 'trail-plan-today',
          text: `${String(packCount)} Trail ${packCount === 1 ? 'Pack' : 'Packs'} ready to open`,
          onGo: goJournal,
        }
      : !isCapped
        ? {
            horizon: 'Today',
            testId: 'trail-plan-today',
            text: `${String(meterRemaining)} ${meterRemaining === 1 ? 'spin' : 'spins'} to your next Trail Pack`,
            onGo: goPlay,
          }
        : liveEvent
          ? {
              horizon: 'Today',
              testId: 'trail-plan-today',
              text: `${liveEvent.promo.name} live · ${liveEvent.endsLabel}`,
              onGo: goJournal,
            }
          : {
              horizon: 'Today',
              testId: 'trail-plan-today',
              text: 'Back tomorrow — fresh Trail Packs await',
              onGo: goJournal,
            }

  // This week: the next thing on the calendar.
  const upcoming = getUpcomingPromos(promos, albumCodeFromAlbumId(album.id), nowMs)[0]
  const week: PlanRow = upcoming
    ? {
        horizon: 'This week',
        testId: 'trail-plan-week',
        text: `${upcoming.name} starts ${formatStart(Date.parse(upcoming.startsAt), nowMs)}`,
        onGo: goPromotions,
      }
    : liveEvent
      ? {
          horizon: 'This week',
          testId: 'trail-plan-week',
          text: `${liveEvent.promo.name} · ${liveEvent.endsLabel}`,
          onGo: goJournal,
        }
      : {
          horizon: 'This week',
          testId: 'trail-plan-week',
          text: 'Town Events post on the noticeboard',
          onGo: goPromotions,
        }

  // Loyalty period: standing on the golden path, one tap to the Lounge.
  const loyaltyLevel = getLevelByXP(xp)
  const loyaltyNext = getNextLevel(loyaltyLevel)
  const period: PlanRow = {
    horizon: 'Period',
    testId: 'trail-plan-period',
    text: loyaltyNext
      ? `${loyaltyLevel.name} · ${String(Math.round(calculateProgressPercentage(xp, loyaltyLevel)))}% to Lv ${String(loyaltyNext.rank)}`
      : `${loyaltyLevel.name} · max level`,
    onGo: () => {
      openDialog('loyalty')
    },
  }

  // This season: standing + honest horizon.
  const season: PlanRow = {
    horizon: 'Season',
    testId: 'trail-plan-season',
    text: `${String(progress.totalOwned)}/${String(progress.totalCards)} artifacts · ends ${formatSeasonEnd(album.endDate)}`,
    onGo: goJournal,
  }

  return (
    <section className='mb-trail-plan' data-testid='trail-plan-card' aria-label='Your MegaBonanza plan'>
      <h3 className='mb-trail-plan__title'>Your Trail Plan</h3>
      {[today, week, period, season].map((row) => (
        <button
          key={row.horizon}
          type='button'
          className='mb-trail-plan__row'
          data-testid={row.testId}
          onClick={row.onGo}
        >
          <span className='mb-trail-plan__horizon'>{row.horizon}</span>
          <span className='mb-trail-plan__text'>{row.text}</span>
          <span className='mb-trail-plan__go' aria-hidden='true'>
            ›
          </span>
        </button>
      ))}
    </section>
  )
}
