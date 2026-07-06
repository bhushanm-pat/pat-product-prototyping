/**
 * AlbumsPage
 *
 * Card album page showing all sets in a Monopoly Go / Coin Master-style layout.
 * Active album is always the hero section on top. Past albums appear below
 * as collapsible accordion cards (only one expanded at a time).
 */

import { useEffect, useState } from 'react'
import { CardSetDetail, InfoButton } from '@/app/components/ui'
import { StarExchange } from '@/app/components/dialogs/StarExchange/StarExchange'
import {
  useActiveAlbum,
  useAlbumProgress,
  useAlbumActions,
  useAlbumStore,
  useSelectedSet,
  useStarBalance,
} from '@/app/stores/albums/useAlbumStore'
import { useCardPackActions, useCardPackData } from '@/app/stores/cards/useCardPackStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useBrandId, useBrandSlot } from '@/app/brands'
import { FrontierJournalPage } from '@/app/components/frontier-trail'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { m as MotionEl } from 'motion/react'
import { PreviousSeasons, SetIconWithBadge } from './AlbumsPage/PastAlbumCard'
import { formatCompact } from '@/app/utils/formatUtils'
import { useLoadAlbumFont, getAlbumFont } from './AlbumsPage/albumFontUtils'
import { PackIndicator, getTimeLeft, AlbumInfoModal, countOneAwaySets } from './AlbumsPage/AlbumHelpers'
import './AlbumsPage/AlbumsPage.css'

/* ═══════════════════════════════════════════════════
   PAGE COMPONENT
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Albums Page mock UI surface, delegating to the brand-gated
 * Frontier Trail journal on supported brands (prototype page takeover).
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function AlbumsPage() {
  const brandId = useBrandId()
  if (isFrontierTrailSupported(brandId)) return <FrontierJournalPage />
  return <BaselineAlbumsPage />
}

/** PlayFame-baseline albums layout (all brands without the Frontier Trail takeover). */
function BaselineAlbumsPage() {
  const PageShellSlot = useBrandSlot('page-shell')
  const { selectSet, clearSelectedSet } = useAlbumActions()
  const { checkPendingPacks, openNextPack, dismissToast } = useCardPackActions()
  const { queue: packQueue } = useCardPackData()
  const [infoOpen, setInfoOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const starBalance = useStarBalance()

  const activeAlbum = useActiveAlbum()
  // Tick once a minute so the album countdown (Xd Yh granularity) stays fresh
  // while the page is visible instead of freezing at its first-render value.
  const { nowMs } = useCurrentTime()
  const activeProgress = useAlbumProgress(activeAlbum?.id ?? '')
  const claimedSets = useAlbumStore((s) => s.claimedSets)
  const { album: selectedSetAlbum, set: selectedSet } = useSelectedSet()

  /* Show pack toast on mount if there are pending packs */
  useEffect(() => {
    checkPendingPacks()
  }, [checkPendingPacks])

  /* Load the active album's custom font on mount */
  useLoadAlbumFont(activeAlbum)

  const activeFont = getAlbumFont(activeAlbum)

  if (!activeAlbum || !PageShellSlot) return null

  const activeOverallPct =
    activeProgress.totalCards > 0 ? Math.round((activeProgress.totalOwned / activeProgress.totalCards) * 100) : 0
  const oneAwayCount = countOneAwaySets(activeProgress.sets, claimedSets)

  return (
    <>
      <PageShellSlot title='My Albums' showBack playfameHeader='title'>
        <div className='albums-page'>
          <div className='albums-page__inner'>
            {/* ─── Active Album Banner ─── */}
            <MotionEl.div
              className='albums-page__banner'
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <img className='albums-page__banner-img' src={activeAlbum.bannerImage} alt='' draggable={false} />

              <div className='albums-page__banner-overlay'>
                <h2 className='albums-page__banner-title' style={{ fontFamily: activeFont }}>
                  {activeAlbum.name}
                </h2>

                <p className='albums-page__banner-subtitle' style={{ fontFamily: activeFont }}>
                  Complete album to win
                </p>

                {/* Frosted rewards card */}
                <div className='albums-page__rewards'>
                  {activeAlbum.rewards.map((reward) => {
                    const compactLabel =
                      reward.label === 'Free Spins' ? 'Spins' : reward.label === 'Free SC' ? 'SC' : reward.label

                    return (
                      <div key={reward.type} className='albums-page__reward'>
                        <img
                          className='albums-page__reward-img'
                          src={reward.icon}
                          alt={reward.label}
                          draggable={false}
                        />
                        <span className='albums-page__reward-amount'>{formatCompact(reward.amount)}</span>
                        <span className='albums-page__reward-label'>{compactLabel}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Timer pill — centered on top border of banner, matches HomeFeatureIcon timer */}
              <div className='albums-page__timer'>
                <div className='albums-page__timer-inner'>
                  <span className='albums-page__timer-text'>{getTimeLeft(activeAlbum.endDate, nowMs)}</span>
                </div>
              </div>

              {/* Pack indicator — bouncing icon at bottom-left of banner */}
              <PackIndicator queue={packQueue} onOpen={openNextPack} />
            </MotionEl.div>

            {/* ─── Progress + Info row ─── */}
            <div className='albums-page__progress-row'>
              <div className='albums-page__progress-bar'>
                <div className='albums-page__progress-fill' style={{ inlineSize: `${String(activeOverallPct)}%` }} />
                <span className='albums-page__progress-text'>
                  {activeProgress.totalOwned}/{activeProgress.totalCards}
                </span>
              </div>

              {/* Star exchange button — balance hidden, shown inside dialog */}
              <MotionEl.button
                data-testid='albums-page-shop-open'
                type='button'
                onClick={() => {
                  dismissToast()
                  setShopOpen(true)
                }}
                aria-label='Star exchange'
                animate={starBalance > 0 ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                transition={starBalance > 0 ? { duration: 2, repeat: Infinity, repeatDelay: 4 } : undefined}
                className='albums-page__star-btn'
              >
                <img
                  className={
                    starBalance > 0 ? 'albums-page__star-icon albums-page__star-icon--lit' : 'albums-page__star-icon'
                  }
                  src='/assets/images/icons/star.webp'
                  alt=''
                  draggable={false}
                />
              </MotionEl.button>

              <InfoButton
                data-testid='albums-page-info-open'
                onClick={() => {
                  dismissToast()
                  setInfoOpen(true)
                }}
                aria-label='Album info'
              />
            </div>

            {/* ─── One-away pull: quiet truthful nudge under the progress row ─── */}
            {oneAwayCount > 0 && (
              <p data-testid='albums-one-away-chip' className='albums-page__one-away'>
                <span aria-hidden='true' className='albums-page__one-away-dot' />
                {oneAwayCount === 1 ? '1 set is 1 card away' : `${String(oneAwayCount)} sets are 1 card away`}
              </p>
            )}

            {/* ─── Active Album Sets Grid ─── */}
            <div className='albums-page__sets-grid'>
              {activeAlbum.sets.map((albumSet, i) => {
                const sp = activeProgress.sets.find((s) => s.setId === albumSet.id)
                return (
                  <MotionEl.div
                    key={albumSet.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03, duration: 0.3 }}
                  >
                    <SetIconWithBadge
                      data-testid='albums-page-select-set'
                      setId={albumSet.id}
                      name={albumSet.name}
                      image={albumSet.image}
                      baseColor={albumSet.baseColor}
                      owned={sp?.owned ?? 0}
                      total={sp?.total ?? 9}
                      size={95}
                      fontFamily={activeFont}
                      onClick={() => {
                        dismissToast()
                        selectSet(activeAlbum.id, albumSet.id)
                      }}
                    />
                  </MotionEl.div>
                )
              })}
            </div>

            {/* ─── Previous Seasons ─── */}
            <PreviousSeasons />
          </div>
        </div>
      </PageShellSlot>

      <AlbumInfoModal
        isOpen={infoOpen}
        onClose={() => {
          setInfoOpen(false)
        }}
      />
      <StarExchange
        isOpen={shopOpen}
        onClose={() => {
          setShopOpen(false)
        }}
      />

      {selectedSetAlbum && selectedSet && (
        <CardSetDetail album={selectedSetAlbum} set={selectedSet} isOpen onClose={clearSelectedSet} />
      )}
    </>
  )
}
