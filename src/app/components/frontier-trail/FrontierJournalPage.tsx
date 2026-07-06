/**
 * FrontierJournalPage
 *
 * MegaBonanza's collection home — a wild-west Trail Journal that replaces the
 * PlayFame-derived albums layout when the Frontier Trail prototype is active.
 * Hero banner with season clock, a wooden action rail (pack chest, star pouch,
 * trail-meter mini, info), and a poster wall of sets with loud claimable
 * states. All flows reuse the existing dialogs and stores (CardSetDetail,
 * StarExchange, AlbumInfoModal, card-pack queue) — this is presentation and
 * information architecture, not new mechanics.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrandId, useBrandSlot } from '@/app/brands'
import { CardSetDetail } from '@/app/components/ui/CardSetDetail'
import { StarExchange } from '@/app/components/dialogs/StarExchange/StarExchange'
import { buildGameRoute } from '@/app/config/routes'
import { getPlayNowGameCode } from '@/app/data/prototypes/playNowGame'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { AlbumInfoModal, getMostValuablePack } from '@/app/pages/AlbumsPage/AlbumHelpers'
import { getAlbumFont, useLoadAlbumFont } from '@/app/pages/AlbumsPage/albumFontUtils'
import {
  useActiveAlbum,
  useAlbumActions,
  useAlbumProgress,
  useAlbumStore,
  useIsAlbumClaimed,
  useSelectedSet,
  useStarBalance,
  useWildCardData,
} from '@/app/stores/albums/useAlbumStore'
import { FinaleCeremony } from './FinaleCeremony'
import { SeasonRecapCard } from './SeasonRecapCard'
import { useSeasonCloseout, useSeasonRecap, useSeasonVault } from './useSeasonCloseout'
import { useCardPackActions, useCardPackData, getPackDefinition } from '@/app/stores/cards/useCardPackStore'
import { useTrailMeterData } from '@/app/stores/features/prototypes/useTrailMeterStore'
import { getPromoEffectsNow, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { TownEventBanner } from './TownEventBanner'
import {
  buildVaultPreview,
  calculateProgressPercent,
  calculateTrailMeterPercent,
  getClaimableSetCount,
  isAlbumComplete,
} from './FrontierJournalPage.model'
import {
  FrontierJournalActionRail,
  FrontierJournalHero,
  FrontierJournalProgress,
  FrontierJournalSetWall,
  FrontierJournalStatusLines,
} from './FrontierJournalPage.parts'

/** Renders the MegaBonanza Trail Journal collection page. */
export function FrontierJournalPage() {
  const PageShellSlot = useBrandSlot('page-shell')
  const brandId = useBrandId()
  const navigate = useNavigate()
  const album = useActiveAlbum()
  const { selectSet, clearSelectedSet, claimAlbumRewards } = useAlbumActions()
  const { openNextPack, checkPendingPacks, dismissToast } = useCardPackActions()
  const { queue: packQueue } = useCardPackData()
  const starBalance = useStarBalance()
  const { held: wildHeld } = useWildCardData()
  const { ticks, target, dailyGrants, dailyCap, isCapped } = useTrailMeterData()
  // Subscribe so schedule seeding/edits re-render the boom label and spotlight tag.
  usePromoSchedule()
  const { nowMs } = useCurrentTime()
  const progress = useAlbumProgress(album?.id ?? '')
  const claimedSets = useAlbumStore((s) => s.claimedSets)
  const { album: selectedSetAlbum, set: selectedSet } = useSelectedSet()
  const [infoOpen, setInfoOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const [claiming, setClaiming] = useState(false)
  const [ceremonyVisible, setCeremonyVisible] = useState(false)
  const albumClaimed = useIsAlbumClaimed(album?.id ?? '')
  const { seasonEnded } = useSeasonCloseout()
  const vault = useSeasonVault()
  const recap = useSeasonRecap()

  useEffect(() => {
    checkPendingPacks()
  }, [checkPendingPacks])

  useLoadAlbumFont(album)

  if (!album || !PageShellSlot) return null

  const font = getAlbumFont(album)
  const overallPct = calculateProgressPercent(progress.totalOwned, progress.totalCards)
  const headPack = getMostValuablePack(packQueue)
  const headPackImage = headPack
    ? getPackDefinition(headPack.packType).image
    : '/assets/images/cards/packs/card-pack-closed.webp'
  const claimableCount = getClaimableSetCount(progress.sets, claimedSets)
  // Pack Boom advertises at the open affordance itself (the boost applies at
  // open time); a live Spotlight tags its set card so the banner's promise
  // points at a concrete target on the wall. The schedule subscription above
  // keeps this render-time read fresh; spotlight comes back as an album set id.
  const liveEffects = getPromoEffectsNow(album.id, nowMs)
  const boomBonus = liveEffects.packBonusCards
  const spotlightSetId = liveEffects.spotlight?.setCode
  const trailMeterPct = calculateTrailMeterPercent({ ticks, target, isCapped })

  const handlePlay = () => {
    const gameCode = getPlayNowGameCode(brandId)
    if (gameCode) void navigate(buildGameRoute(gameCode, brandId))
  }

  const vaultPreview = buildVaultPreview({ endDate: album.endDate, nowMs, seasonEnded, starBalance })

  // Album finale: complete + unclaimed → the rewards strip becomes the claim
  // panel (in place — no new floating element). Credit happens BEFORE the
  // ceremony so an interrupted animation can never lose the grant.
  const albumComplete = isAlbumComplete(progress.totalOwned, progress.totalCards)
  const albumClaimable = albumComplete && !albumClaimed
  const handleClaimAlbum = () => {
    setClaiming(true)
    if (claimAlbumRewards(album.id)) {
      setCeremonyVisible(true)
    }
    setClaiming(false)
  }

  return (
    <>
      <PageShellSlot title='Trail Journal' showBack playfameHeader='title'>
        <div className='frontier-journal'>
          <FrontierJournalHero
            album={album}
            font={font}
            nowMs={nowMs}
            seasonEnded={seasonEnded}
            albumClaimable={albumClaimable}
            albumClaimed={albumClaimed}
            claiming={claiming}
            totalCards={progress.totalCards}
            onClaimAlbum={handleClaimAlbum}
          />

          <FrontierJournalProgress
            totalOwned={progress.totalOwned}
            totalCards={progress.totalCards}
            overallPct={overallPct}
          />

          <FrontierJournalActionRail
            packQueueLength={packQueue.length}
            headPackImage={headPackImage}
            boomBonus={boomBonus}
            starBalance={starBalance}
            wildHeld={wildHeld}
            ticks={ticks}
            target={target}
            dailyGrants={dailyGrants}
            dailyCap={dailyCap}
            isCapped={isCapped}
            trailMeterPct={trailMeterPct}
            onOpenPack={() => {
              dismissToast()
              openNextPack()
            }}
            onOpenStars={() => {
              dismissToast()
              setShopOpen(true)
            }}
            onPlay={handlePlay}
            onOpenInfo={() => {
              dismissToast()
              setInfoOpen(true)
            }}
          />

          <FrontierJournalStatusLines
            vaultPreview={vaultPreview}
            vault={vault}
            albumId={album.id}
            claimableCount={claimableCount}
          />

          {/* ─── Town Events (live banner + combined events line) ─── */}
          <TownEventBanner />

          <FrontierJournalSetWall
            sets={album.sets}
            progressSets={progress.sets}
            claimedSets={claimedSets}
            spotlightSetId={spotlightSetId}
            font={font}
            onSelectSet={(setId) => {
              dismissToast()
              selectSet(album.id, setId)
            }}
          />
        </div>

        {/* Album finale ceremony — decorative, rewards already credited */}
        {recap && recap.albumId === album.id && <SeasonRecapCard recap={recap} />}
        {ceremonyVisible && (
          <FinaleCeremony
            rewards={album.rewards}
            onDone={() => {
              setCeremonyVisible(false)
            }}
          />
        )}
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
