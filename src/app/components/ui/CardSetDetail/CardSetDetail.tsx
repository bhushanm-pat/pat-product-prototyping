/**
 * CardSetDetail
 *
 * Full-screen modal showing all 9 cards in an album set.
 * Header: warm gradient banner with set icon + name + rewards.
 * Body: 3x3 grid of cards matching the card-pack opening design exactly.
 * Owned cards: front image, gold stars, colored ribbon, NEW starburst badge.
 * Unowned cards: same card frame with card back, visible name, gray stars.
 * Duplicates: "+N" badge on top-right corner.
 *
 * Supports RECYCLE MODE: users select duplicate cards to recycle into Stars.
 * Selection state lives in useCardSelectionStore (shared with future trading/gifting).
 *
 * @module CardSetDetail
 */

import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { isWildCardAlbum } from '@/app/data/prototypes/frontierTrail'
import {
  useSetCardOwnership,
  useAlbumProgress,
  useAlbumActions,
  useStarBalance,
  useIsSetClaimed,
  useWildCardData,
} from '@/app/stores/albums/useAlbumStore'
import {
  useCardSelectionActions,
  useCardSelectionData,
  useCardSelectionMode,
  useCardSelectionStore,
} from '@/app/stores/cards/useCardSelectionStore'
import { useFireworkActions } from '@/app/stores/features/useFireworkStore'
import type { Album, AlbumCard, AlbumSet } from '@/app/stores/albums/useAlbumStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import {
  buildCardSetProgress,
  cardSetBannerSubtitle,
  claimAnimationDurationMs,
  hasRecyclableCard,
  recycleAvailableCount,
} from './CardSetDetail.model'
import { CardSetDetailView, type CardSetGridCard } from './CardSetDetail.parts'
import type { WildConfirmCard } from './WildRedeemConfirm'
import './CardSetDetail.css'

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */

export interface CardSetDetailProps {
  album: Album
  set: AlbumSet
  isOpen: boolean
  onClose: () => void
}

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════ */

export const CardSetDetail = memo(function CardSetDetail({ album, set, isOpen, onClose }: CardSetDetailProps) {
  const cardOwnership = useSetCardOwnership(set.id)
  const albumProgress = useAlbumProgress(album.id)
  const setProgress = albumProgress.sets.find((s) => s.setId === set.id)
  const progress = buildCardSetProgress(setProgress?.owned ?? 0, setProgress?.total ?? 9)
  const { owned, total, isComplete: isSetComplete } = progress
  const albumFont = album.customFont ? `'${album.customFont.family}', system-ui, sans-serif` : undefined

  const { markSetViewed, recycleCards, claimSetRewards, redeemWildCard } = useAlbumActions()
  const starBalance = useStarBalance()
  const isSetClaimed = useIsSetClaimed(set.id)
  const { held: wildHeld } = useWildCardData()
  const { trigger: triggerFirework } = useFireworkActions()
  /** True while the reward fly-away animation is playing */
  const [isClaiming, setIsClaiming] = useState(false)
  /** Track whether the user claimed during this modal session (button stays disabled until next open) */
  const [claimedThisSession, setClaimedThisSession] = useState(false)
  const { clearTimeouts: clearClaimTimer, scheduleTimeout: scheduleClaimTimer } = useTimeoutRegistry()

  /* Card selection store (shared between recycle/trade/gift) */
  const { mode: selectionMode } = useCardSelectionMode()
  const { selections, totalStars, totalCards } = useCardSelectionData()
  const { enterMode, exitMode, selectCard, deselectCard, selectAllInSet } = useCardSelectionActions()

  const isRecycleMode = selectionMode === 'recycle'

  /* Wild Horseshoe redemption — album-gated so PF and past albums render
     byte-identical even while a wild card is held (mock wallet is global) */
  const wildActive = isWildCardAlbum(album) && wildHeld > 0 && !isRecycleMode
  const [wildConfirmCard, setWildConfirmCard] = useState<WildConfirmCard | null>(null)

  /* Check if set has any recyclable cards */
  const hasRecyclableCards = useMemo(() => hasRecyclableCard(cardOwnership), [cardOwnership])

  useEffect(() => {
    if (isOpen) markSetViewed(set.id)
  }, [isOpen, set.id, markSetViewed])

  /* Exit recycle mode when modal closes */
  useEffect(() => {
    if (!isOpen && selectionMode !== 'idle') {
      exitMode()
    }
  }, [isOpen, selectionMode, exitMode])

  /* Card inspect state (only in normal mode) */
  const [focusedCard, setFocusedCard] = useState<number | null>(null)
  const handleCardSelect = useCallback((index: number) => {
    setFocusedCard((prev) => (prev === index ? null : index))
  }, [])
  const handleDismiss = useCallback(() => {
    setFocusedCard(null)
  }, [])

  /* Recycle mode handlers */
  const handleEnterRecycle = useCallback(() => {
    setFocusedCard(null)
    enterMode('recycle', set.id)
  }, [enterMode, set.id])

  const handleExitRecycle = useCallback(() => {
    exitMode()
  }, [exitMode])

  const handleSelectAll = useCallback(() => {
    selectAllInSet(set.id)
  }, [selectAllInSet, set.id])

  const [isRecycling, setIsRecycling] = useState(false)
  const { clearTimeouts: clearRecycleTimer, scheduleTimeout: scheduleRecycleTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (isOpen) return
    clearRecycleTimer()
    clearClaimTimer()
  }, [isOpen, clearRecycleTimer, clearClaimTimer])

  const handleConfirmRecycle = useCallback(() => {
    if (totalCards === 0) return
    // Capture selections before async gap to avoid stale closure
    const currentSelections = useCardSelectionStore.getState().selections
    setIsRecycling(true)

    // Small delay for dissolve animation before actual recycle
    clearRecycleTimer()
    scheduleRecycleTimer(() => {
      recycleCards(currentSelections)
      exitMode()
      setIsRecycling(false)
    }, 500)
  }, [totalCards, clearRecycleTimer, scheduleRecycleTimer, recycleCards, exitMode])

  const handleClaimRewards = useCallback(() => {
    setIsClaiming(true)
    // Per-trigger overrides; do not mutate persistent firework config.
    triggerFirework({ burstCount: 5, spreadWidth: 350 })
    const rewardCount = set.rewards.length
    const totalDurationMs = claimAnimationDurationMs(rewardCount)
    clearClaimTimer()
    scheduleClaimTimer(() => {
      claimSetRewards(set.id)
      setClaimedThisSession(true)
      setIsClaiming(false)
    }, totalDurationMs)
  }, [claimSetRewards, clearClaimTimer, scheduleClaimTimer, set.id, set.rewards.length, triggerFirework])

  const handleRecycleSelect = useCallback(
    (cardId: string, rarity: AlbumCard['rarity']) => {
      selectCard(cardId, rarity)
    },
    [selectCard],
  )

  const handleRecycleDeselect = useCallback(
    (cardId: string) => {
      deselectCard(cardId)
    },
    [deselectCard],
  )

  const handleWildCardRequest = useCallback((card: WildConfirmCard) => {
    setWildConfirmCard(card)
  }, [])

  const handleWildCancel = useCallback(() => {
    setWildConfirmCard(null)
  }, [])

  const handleWildConfirm = useCallback(
    (cardId: string) => {
      const redeemed = redeemWildCard(cardId)
      setWildConfirmCard(null)
      if (redeemed) handleDismiss()
    },
    [redeemWildCard, handleDismiss],
  )

  /* Close handler — exit recycle mode first if active */
  const handleClose = useCallback(() => {
    if (isRecycleMode) {
      exitMode()
    }
    onClose()
  }, [isRecycleMode, exitMode, onClose])

  const gridCards = useMemo<readonly CardSetGridCard[]>(() => {
    return cardOwnership.map(({ card, isOwned, count, isNew }, index) => {
      const selectedCount = selections.get(card.id)?.count ?? 0

      return {
        card,
        isOwned,
        count,
        isNew,
        index,
        selected: !isRecycleMode && focusedCard === index,
        dimmed: !isRecycleMode && focusedCard !== null && focusedCard !== index,
        recycleSelected: selectedCount,
        recycleAvailable: recycleAvailableCount(count, selectedCount),
        isDissolving: isRecycling && selectedCount > 0,
        wildSelectable: wildActive && !isOwned,
      }
    })
  }, [cardOwnership, selections, isRecycleMode, focusedCard, isRecycling, wildActive])

  return (
    <CardSetDetailView
      isOpen={isOpen}
      onClose={handleClose}
      set={set}
      albumCardBack={album.cardBack}
      albumFont={albumFont}
      progress={progress}
      bannerSubtitle={cardSetBannerSubtitle(isRecycleMode, isSetComplete)}
      isSetComplete={isSetComplete}
      isSetClaimed={isSetClaimed}
      isClaiming={isClaiming}
      claimedThisSession={claimedThisSession}
      rewardsClaimed={isSetClaimed || claimedThisSession}
      showInspectOverlay={!isRecycleMode && focusedCard !== null}
      showCompletedTitle={isSetComplete && isSetClaimed && !claimedThisSession && !isRecycleMode}
      showWildHint={wildActive && owned < total}
      gridCards={gridCards}
      isRecycleMode={isRecycleMode}
      starBalance={starBalance}
      totalStars={totalStars}
      totalCards={totalCards}
      hasRecyclableCards={hasRecyclableCards}
      wildConfirmCard={wildConfirmCard}
      onClaimRewards={handleClaimRewards}
      onInspectDismiss={handleDismiss}
      onCardSelect={handleCardSelect}
      onRecycleSelect={handleRecycleSelect}
      onRecycleDeselect={handleRecycleDeselect}
      onEnterRecycle={handleEnterRecycle}
      onExitRecycle={handleExitRecycle}
      onSelectAll={handleSelectAll}
      onConfirmRecycle={handleConfirmRecycle}
      onWildCardRequest={handleWildCardRequest}
      onWildCancel={handleWildCancel}
      onWildConfirm={handleWildConfirm}
    />
  )
})
