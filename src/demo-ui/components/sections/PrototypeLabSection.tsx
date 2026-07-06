/**
 * PrototypeLabSection Component
 *
 * Harness controls for the prototype features (Style Series, Welcome Back,
 * Streak Shield, Coin Drop, Series Frames): honest-clock day advance, lapse
 * seeding, qualification toggle, reward grants, and resets. Display-only
 * state lines mirror the active brand.
 */

import React from 'react'
import { useBrandSelection } from '@/app/brands/brandStore'
import { COIN_DROP_PRESETS, formatCoinDropAmounts, isCoinDropSupported } from '@/app/data/prototypes/coinDrop'
import { isStyleSeriesSupported } from '@/app/data/prototypes/styleSeries'
import { isStreakShieldSupported } from '@/app/data/prototypes/streakShield'
import { DAY_MS, isWelcomeBackSupported } from '@/app/data/prototypes/welcomeBack'
import { unlockedFrames } from '@/app/data/prototypes/seriesFrames'
import { useCoinDropActions, useCoinDropGrants } from '@/app/stores/features/prototypes/useCoinDropStore'
import {
  mergedCareerFacts,
  useCosmeticsActions,
  useCosmeticsStore,
} from '@/app/stores/features/prototypes/useCosmeticsStore'
import {
  performDailyClaim,
  useStreakShieldActions,
  useStreakShieldStore,
} from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useStyleSeriesActions, useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useWelcomeBackActions, useWelcomeBackStore } from '@/app/stores/features/prototypes/useWelcomeBackStore'
import {
  advanceStreakShieldDayForReview,
  openWelcomeBackEpisodeForReview,
  primeStreakShieldForReview,
  showStyleSeriesInviteForReview,
} from '@/demo-ui/lib/prototypeReviewLaunchers'
import { Button } from '../ui/Button'
import { StatusRow } from '../ui/feedback/StatusTable'
import { LuckyDropLab, PlayPaceLab, ProfileShowcaseLab, ReentryLab, ReturnTicketLab } from './prototype-lab'
import { Section } from './Section'

interface PrototypeStatusPanelProps {
  children: React.ReactNode
  label: string
}

const PrototypeStatusPanel: React.FC<PrototypeStatusPanelProps> = ({ children, label }) => (
  <div aria-label={`${label} status`} className='space-y-1 text-xs' role='status'>
    {children}
  </div>
)

/**
 * PrototypeLabSection - demo controls for the prototype loop features.
 *
 * @returns Section with per-feature demo controls for the active brand.
 */
export const PrototypeLabSection: React.FC = () => {
  const { activeBrandId: brandId } = useBrandSelection()

  const seriesState = useStyleSeriesStore((state) => state.brands[brandId])
  const seriesSupported = isStyleSeriesSupported(brandId)
  const dayOffsetMs = useStyleSeriesStore((state) => state.dayOffsetMs)
  const { openDialog, setDayOffset, setQualified, settleIfNeeded, reset: resetSeries } = useStyleSeriesActions()

  const welcomeState = useWelcomeBackStore((state) => state.brands[brandId])
  const welcomeSupported = isWelcomeBackSupported(brandId)
  const { checkIn, setLastSeenAt, reset: resetWelcome } = useWelcomeBackActions()

  const facts = useCosmeticsStore((state) => state.facts)
  const equipped = useCosmeticsStore((state) => state.equippedFrame)
  const { noteSeriesFacts, reset: resetCosmetics } = useCosmeticsActions()

  const shieldPosition = useStreakShieldStore((state) => state.streakPosition)
  const shieldForge = useStreakShieldStore((state) => state.forgeProgress)
  const shieldArmed = useStreakShieldStore((state) => state.shieldArmed)
  const shieldSave = useStreakShieldStore((state) => state.savePending)
  const shieldOffsetMs = useStreakShieldStore((state) => state.dayOffsetMs)
  const { reset: resetShield } = useStreakShieldActions()
  const shieldSupported = isStreakShieldSupported(brandId)

  const coinDrops = useCoinDropGrants(brandId)
  const coinDropSupported = isCoinDropSupported(brandId)
  const { grant: grantCoinDrop, reset: resetCoinDrops } = useCoinDropActions()
  const pendingCoinDrops = coinDrops.filter((drop) => drop.claimedAt === null).length
  const claimedCoinDrops = coinDrops.length - pendingCoinDrops

  const offsetDays = Math.round(dayOffsetMs / DAY_MS)
  const welcomeEpisode = welcomeState?.episode
  const unlocked = unlockedFrames(mergedCareerFacts(facts))
  const shieldState = !shieldSupported
    ? 'unsupported brand'
    : shieldSave !== null
      ? 'saved'
      : shieldArmed
        ? 'armed'
        : 'unarmed'

  return (
    <Section title='Prototype Lab' defaultOpen={false} data-testid='prototype-lab-section'>
      <div className='space-y-3 text-xs'>
        <div className='space-y-2'>
          <p className='font-semibold'>Style Series — {brandId}</p>
          <PrototypeStatusPanel label='Style Series'>
            <StatusRow
              label='State'
              value={!seriesSupported ? 'unsupported brand' : seriesState ? seriesState.status : 'no state yet'}
            />
            <StatusRow label='Week' value={seriesSupported ? (seriesState?.weekKey ?? '—') : '—'} />
            <StatusRow
              label='Qualified'
              value={seriesSupported ? (seriesState ? (seriesState.qualified ? 'Yes' : 'No') : '—') : '—'}
            />
            <StatusRow label='Clock' value={`+${String(offsetDays)}d`} />
          </PrototypeStatusPanel>
          <div aria-label='Style Series review actions' className='mt-1 flex flex-wrap gap-2' role='group'>
            <Button
              variant='primary'
              data-testid='lab-series-show-invite'
              disabled={!seriesSupported}
              onClick={() => {
                showStyleSeriesInviteForReview(brandId, { openDialog, settleIfNeeded })
              }}
            >
              Show invite
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-series-advance-day'
              disabled={!seriesSupported}
              onClick={() => {
                setDayOffset(dayOffsetMs + DAY_MS)
                settleIfNeeded(brandId)
              }}
            >
              Advance 1 day
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-series-toggle-qualified'
              disabled={!seriesSupported}
              onClick={() => {
                setQualified(brandId, !(seriesState?.qualified ?? true))
              }}
            >
              {seriesState?.qualified === false ? 'Set qualified' : 'Set unqualified'}
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-series-reset'
              disabled={!seriesSupported}
              onClick={() => {
                resetSeries()
              }}
            >
              Reset series
            </Button>
          </div>
        </div>

        <div className='space-y-2'>
          <p className='font-semibold'>Welcome Back — {brandId}</p>
          <PrototypeStatusPanel label='Welcome Back'>
            <StatusRow
              label='Episode'
              value={
                !welcomeSupported
                  ? 'unsupported brand'
                  : welcomeState
                    ? welcomeEpisode && !welcomeEpisode.resolved
                      ? 'Open'
                      : 'No open episode'
                    : 'no baseline yet'
              }
            />
            <StatusRow
              label='Away'
              value={welcomeEpisode && !welcomeEpisode.resolved ? `${String(welcomeEpisode.absenceDays)}d` : '—'}
            />
          </PrototypeStatusPanel>
          <div aria-label='Welcome Back review actions' className='mt-1 flex flex-wrap gap-2' role='group'>
            <Button
              variant='primary'
              data-testid='lab-welcome-open-episode'
              disabled={!welcomeSupported}
              onClick={() => {
                openWelcomeBackEpisodeForReview(brandId, { checkIn, setLastSeenAt })
              }}
            >
              Open 4-day episode
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-welcome-reset'
              disabled={!welcomeSupported}
              onClick={() => {
                resetWelcome()
              }}
            >
              Reset welcome back
            </Button>
          </div>
        </div>

        <div className='space-y-2'>
          <p className='font-semibold'>Streak Shield — {brandId}</p>
          <PrototypeStatusPanel label='Streak Shield'>
            <StatusRow label='Day' value={String(shieldPosition)} />
            <StatusRow label='Forge' value={`${String(shieldForge)} / 3`} />
            <StatusRow label='Shield' value={shieldState} />
            <StatusRow label='Clock' value={`+${String(Math.round(shieldOffsetMs / DAY_MS))}d`} />
          </PrototypeStatusPanel>
          <div aria-label='Streak Shield review actions' className='mt-1 flex flex-wrap gap-2' role='group'>
            <Button
              variant='primary'
              data-testid='lab-streak-claim'
              disabled={!shieldSupported}
              onClick={() => {
                primeStreakShieldForReview(useStreakShieldStore.getState())
                performDailyClaim(brandId)
              }}
            >
              Claim today
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-streak-advance'
              disabled={!shieldSupported}
              onClick={() => {
                advanceStreakShieldDayForReview(useStreakShieldStore.getState())
              }}
            >
              Advance 1 day
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-streak-reset'
              disabled={!shieldSupported}
              onClick={() => {
                resetShield()
              }}
            >
              Reset shield
            </Button>
          </div>
        </div>

        <div className='space-y-2'>
          <p className='font-semibold'>Coin Drop — {brandId}</p>
          <PrototypeStatusPanel label='Coin Drop'>
            <StatusRow label='Pending' value={coinDropSupported ? String(pendingCoinDrops) : 'unsupported brand'} />
            <StatusRow label='Claimed' value={coinDropSupported ? String(claimedCoinDrops) : '—'} />
          </PrototypeStatusPanel>
          <div aria-label='Coin Drop review actions' className='mt-1 flex flex-wrap gap-2' role='group'>
            {COIN_DROP_PRESETS.map((preset, index) => (
              <Button
                key={preset.id}
                variant={index === 0 ? 'primary' : 'secondary'}
                data-testid={`lab-coin-drop-grant-${preset.id}`}
                disabled={!coinDropSupported}
                title={`Grant ${formatCoinDropAmounts(preset.gc, preset.sc)} via inbox`}
                onClick={() => {
                  grantCoinDrop(brandId, preset)
                }}
              >
                {preset.label}
              </Button>
            ))}
            <Button
              variant='secondary'
              data-testid='lab-coin-drop-reset'
              disabled={!coinDropSupported}
              onClick={() => {
                resetCoinDrops()
              }}
            >
              Reset coin drops
            </Button>
          </div>
        </div>

        <LuckyDropLab brandId={brandId} />

        <ReentryLab brandId={brandId} />

        <ReturnTicketLab brandId={brandId} />

        <PlayPaceLab brandId={brandId} />

        <ProfileShowcaseLab brandId={brandId} />

        <div className='space-y-2'>
          <p className='font-semibold'>Series Frames</p>
          <PrototypeStatusPanel label='Series Frames'>
            <StatusRow label='Unlocked' value={unlocked.length > 0 ? unlocked.join(', ') : 'none'} />
            <StatusRow label='Equipped' value={equipped ?? 'none'} />
          </PrototypeStatusPanel>
          <div aria-label='Series Frames review actions' className='mt-1 flex flex-wrap gap-2' role='group'>
            <Button
              variant='primary'
              data-testid='lab-frames-grant-champion'
              onClick={() => {
                noteSeriesFacts(brandId, { bankedResult: true, bestRank: 1 })
              }}
            >
              Grant champion career
            </Button>
            <Button
              variant='secondary'
              data-testid='lab-frames-reset'
              onClick={() => {
                resetCosmetics()
              }}
            >
              Reset cosmetics
            </Button>
          </div>
        </div>
      </div>
    </Section>
  )
}
