import { m as MotionEl } from 'motion/react'
import type { Album, AlbumReward, AlbumSet } from '@/app/stores/albums/useAlbumStore'
import type { SeasonVault } from '@/app/stores/albums/albumSeasonActions'
import { InfoButton } from '@/app/components/ui/InfoButton'
import { getTimeLeft } from '@/app/pages/AlbumsPage/AlbumHelpers'
import { PreviousSeasons } from '@/app/pages/AlbumsPage/PastAlbumCard'
import { formatCompact } from '@/app/utils/formatUtils'
import {
  getSetCardState,
  getSetCardTag,
  normalizeRewardLabel,
  type JournalSetProgress,
  type VaultPreviewModel,
} from './FrontierJournalPage.model'

interface FrontierJournalHeroProps {
  album: Album
  font: string | undefined
  nowMs: number
  seasonEnded: boolean
  albumClaimable: boolean
  albumClaimed: boolean
  claiming: boolean
  totalCards: number
  onClaimAlbum: () => void
}

interface FrontierJournalProgressProps {
  totalOwned: number
  totalCards: number
  overallPct: number
}

interface FrontierJournalActionRailProps {
  packQueueLength: number
  headPackImage: string
  boomBonus: number
  starBalance: number
  wildHeld: number
  ticks: number
  target: number
  dailyGrants: number
  dailyCap: number
  isCapped: boolean
  trailMeterPct: number
  onOpenPack: () => void
  onOpenStars: () => void
  onPlay: () => void
  onOpenInfo: () => void
}

interface FrontierJournalStatusLinesProps {
  vaultPreview: VaultPreviewModel | null
  vault: SeasonVault | null
  albumId: string
  claimableCount: number
}

interface FrontierJournalSetWallProps {
  sets: AlbumSet[]
  progressSets: readonly JournalSetProgress[]
  claimedSets: ReadonlySet<string>
  spotlightSetId: string | undefined
  font: string | undefined
  onSelectSet: (setId: string) => void
}

function RewardStrip({ rewards, albumClaimed }: { rewards: AlbumReward[]; albumClaimed: boolean }) {
  return (
    <div className='frontier-journal__rewards' aria-label='Album completion rewards'>
      {albumClaimed && (
        <span className='frontier-journal__claimed-ribbon' data-testid='album-claimed-ribbon'>
          Season completed
        </span>
      )}
      {rewards.map((reward) => (
        <span
          key={reward.type}
          className={`frontier-journal__reward${albumClaimed ? ' frontier-journal__reward--claimed' : ''}`}
        >
          <img src={reward.icon} alt='' draggable={false} />
          <span className='frontier-journal__reward-amount'>{formatCompact(reward.amount)}</span>
          <span className='frontier-journal__reward-label'>{normalizeRewardLabel(reward.label)}</span>
        </span>
      ))}
    </div>
  )
}

/** Renders the Frontier Journal season hero and completion reward area. */
export function FrontierJournalHero({
  album,
  font,
  nowMs,
  seasonEnded,
  albumClaimable,
  albumClaimed,
  claiming,
  totalCards,
  onClaimAlbum,
}: FrontierJournalHeroProps) {
  return (
    <MotionEl.div className='frontier-journal__hero' initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
      <img className='frontier-journal__hero-img' src={album.bannerImage} alt='' draggable={false} />
      <div className='frontier-journal__hero-scrim' aria-hidden='true' />

      <div className='frontier-journal__hero-content'>
        <h2 className='frontier-journal__title' style={{ fontFamily: font }}>
          {album.name}
        </h2>
        <p className='frontier-journal__subtitle'>Fill your journal before the trail ends</p>

        {albumClaimable ? (
          <div className='frontier-journal__claim-panel' data-testid='album-claim-panel'>
            <span className='frontier-journal__claim-copy'>All {totalCards} artifacts collected!</span>
            <button
              type='button'
              className='frontier-journal__claim-btn'
              data-testid='album-claim-button'
              disabled={claiming}
              onClick={onClaimAlbum}
            >
              Claim season rewards
            </button>
          </div>
        ) : (
          <RewardStrip rewards={album.rewards} albumClaimed={albumClaimed} />
        )}
      </div>

      {seasonEnded ? (
        <div className='frontier-journal__timer frontier-journal__timer--ended' data-testid='journal-season-ended'>
          <span>Season ended</span>
        </div>
      ) : (
        <div className='frontier-journal__timer' data-testid='frontier-journal-page-timer'>
          <span>{getTimeLeft(album.endDate, nowMs)}</span>
        </div>
      )}
    </MotionEl.div>
  )
}

/** Renders the Frontier Journal album progress bar. */
export function FrontierJournalProgress({ totalOwned, totalCards, overallPct }: FrontierJournalProgressProps) {
  return (
    <div className='frontier-journal__progress' aria-label='Album progress'>
      <span className='frontier-journal__progress-bar' aria-hidden='true'>
        <span className='frontier-journal__progress-fill' style={{ inlineSize: `${String(overallPct)}%` }} />
      </span>
      <span className='frontier-journal__progress-text'>
        {totalOwned}/{totalCards}
      </span>
    </div>
  )
}

/** Renders the Frontier Journal pack, star, meter, and info action rail. */
export function FrontierJournalActionRail({
  packQueueLength,
  headPackImage,
  boomBonus,
  starBalance,
  wildHeld,
  ticks,
  target,
  dailyGrants,
  dailyCap,
  isCapped,
  trailMeterPct,
  onOpenPack,
  onOpenStars,
  onPlay,
  onOpenInfo,
}: FrontierJournalActionRailProps) {
  return (
    <div className='frontier-journal__rail'>
      <button
        type='button'
        data-testid='journal-rail-packs'
        className='frontier-journal__rail-btn'
        onClick={onOpenPack}
        disabled={packQueueLength === 0}
        aria-label={packQueueLength > 0 ? `Open pack (${String(packQueueLength)} waiting)` : 'No packs waiting'}
      >
        <span className='frontier-journal__rail-icon'>
          <img src={headPackImage} alt='' draggable={false} />
          {packQueueLength > 0 && (
            <span className='frontier-journal__rail-badge' data-testid='journal-rail-pack-count'>
              {packQueueLength}
            </span>
          )}
        </span>
        <span className='frontier-journal__rail-label'>
          {packQueueLength === 0 ? 'No packs' : boomBonus > 0 ? `Open now: +${String(boomBonus)}` : 'Open pack'}
        </span>
      </button>

      <button
        type='button'
        data-testid='journal-rail-stars'
        className='frontier-journal__rail-btn'
        onClick={onOpenStars}
        aria-label='Star exchange'
      >
        <span className='frontier-journal__rail-icon'>
          <img
            src='/assets/images/icons/star.webp'
            alt=''
            draggable={false}
            className={starBalance > 0 ? 'frontier-journal__star--lit' : undefined}
          />
          {starBalance > 0 && <span className='frontier-journal__rail-badge'>{formatCompact(starBalance)}</span>}
          {wildHeld > 0 && (
            <span
              className='frontier-journal__wild-chip'
              data-testid='rail-wild-chip'
              aria-label={`${String(wildHeld)} Wild Horseshoe held`}
            >
              <img src='/assets/images/albums/frontier/wild-horseshoe.webp' alt='' draggable={false} />
              {wildHeld}
            </span>
          )}
        </span>
        <span className='frontier-journal__rail-label'>Stars</span>
      </button>

      <button
        type='button'
        data-testid='journal-rail-meter'
        className='frontier-journal__rail-btn frontier-journal__rail-btn--wide'
        onClick={onPlay}
        aria-label='Play to fill the Trail Meter'
      >
        <span className='frontier-journal__rail-meter'>
          <span className='frontier-journal__rail-meter-top'>
            {isCapped ? 'Trail packs: back tomorrow' : `Trail Meter ${String(ticks)}/${String(target)}`}
          </span>
          <span className='frontier-journal__rail-meter-bar' aria-hidden='true'>
            <span className='frontier-journal__rail-meter-fill' style={{ inlineSize: `${String(trailMeterPct)}%` }} />
          </span>
          <span className='frontier-journal__rail-meter-sub'>
            {isCapped ? `${String(dailyGrants)}/${String(dailyCap)} earned today` : 'Spin to earn packs'}
          </span>
        </span>
      </button>

      <InfoButton data-testid='journal-rail-info' onClick={onOpenInfo} aria-label='Album info' />
    </div>
  )
}

/** Renders Frontier Journal vault and claimable status lines. */
export function FrontierJournalStatusLines({
  vaultPreview,
  vault,
  albumId,
  claimableCount,
}: FrontierJournalStatusLinesProps) {
  return (
    <>
      {vaultPreview && (
        <p className='frontier-journal__vault-line' data-testid='vault-preview'>
          Unspent stars bank for next season: {vaultPreview.starBalance}★ → {vaultPreview.conversionText}{' '}
          {`(${String(vaultPreview.starRate)}★ each, max ${String(vaultPreview.packCap)}) — spending them now buys more.`}
        </p>
      )}
      {vault && vault.fromAlbumId === albumId && (
        <p className='frontier-journal__vault-line frontier-journal__vault-line--banked' data-testid='vault-status'>
          Trail Vault: {vault.bankedPacks} {vault.bankedPacks === 1 ? 'pack' : 'packs'} banked for Season{' '}
          {vault.forSeason}.
        </p>
      )}

      {claimableCount > 0 && (
        <p className='frontier-journal__callout' data-testid='journal-claimable-callout'>
          {claimableCount === 1
            ? 'A set is complete — claim your rewards!'
            : `${String(claimableCount)} sets are complete — claim your rewards!`}
        </p>
      )}
    </>
  )
}

/** Renders the Frontier Journal set wall and previous-season entry point. */
export function FrontierJournalSetWall({
  sets,
  progressSets,
  claimedSets,
  spotlightSetId,
  font,
  onSelectSet,
}: FrontierJournalSetWallProps) {
  return (
    <>
      <div className='frontier-journal__wall'>
        {sets.map((albumSet, i) => {
          const sp = progressSets.find((setProgress) => setProgress.setId === albumSet.id)
          const owned = sp?.owned ?? 0
          const total = sp?.total ?? 9
          const state = getSetCardState(owned, total, claimedSets.has(albumSet.id))
          const tag = getSetCardTag(state, albumSet.id, spotlightSetId)

          return (
            <MotionEl.button
              key={albumSet.id}
              type='button'
              data-testid='journal-set-card'
              data-set-state={state}
              className={`frontier-journal__set frontier-journal__set--${state}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onSelectSet(albumSet.id)
              }}
            >
              {tag.label && (
                <span
                  className={`frontier-journal__set-tag${tag.isSpotlight ? ' frontier-journal__set-tag--spotlight' : ''}`}
                  data-testid={tag.isSpotlight ? 'journal-set-spotlight-tag' : undefined}
                >
                  {tag.label}
                </span>
              )}
              <img className='frontier-journal__set-img' src={albumSet.image} alt='' draggable={false} />
              <span className='frontier-journal__set-name' style={{ fontFamily: font }}>
                {albumSet.name}
              </span>
              <span
                className='frontier-journal__set-progress'
                aria-label={`${String(owned)} of ${String(total)} collected`}
              >
                {Array.from({ length: total }, (_, t) => (
                  <span
                    key={t}
                    aria-hidden='true'
                    className={`frontier-journal__set-dot${t < owned ? ' frontier-journal__set-dot--filled' : ''}`}
                  />
                ))}
                <span className='frontier-journal__set-count'>
                  {owned}/{total}
                </span>
              </span>
            </MotionEl.button>
          )
        })}
      </div>

      <PreviousSeasons />
    </>
  )
}
