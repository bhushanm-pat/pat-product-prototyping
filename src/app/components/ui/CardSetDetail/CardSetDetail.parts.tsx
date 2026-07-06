import type { AlbumCard, AlbumSet } from '@/app/stores/albums/useAlbumStore'
import { CardSetBanner } from './CardSetDetailBanner'
import { CardSetGrid } from './CardSetDetailGrid'
import {
  CardSetDetailModal,
  CardSetInspectOverlay,
  CardSetRecycleFooterPlacement,
  CardSetWildConfirmPlacement,
} from './CardSetDetailOverlays'
import { CardSetClaimArea, CardSetCompletedTitle, CardSetWildHint } from './CardSetDetailStatus'
import type { CardSetGridCard, CardSetProgressView } from './CardSetDetail.types'
import type { WildConfirmCard } from './WildRedeemConfirm'

export type { CardSetGridCard } from './CardSetDetail.types'

interface CardSetDetailViewProps {
  isOpen: boolean
  onClose: () => void
  set: AlbumSet
  albumCardBack: string
  albumFont?: string
  progress: CardSetProgressView
  bannerSubtitle: string
  isSetComplete: boolean
  isSetClaimed: boolean
  isClaiming: boolean
  claimedThisSession: boolean
  rewardsClaimed: boolean
  showInspectOverlay: boolean
  showCompletedTitle: boolean
  showWildHint: boolean
  gridCards: readonly CardSetGridCard[]
  isRecycleMode: boolean
  starBalance: number
  totalStars: number
  totalCards: number
  hasRecyclableCards: boolean
  wildConfirmCard: WildConfirmCard | null
  onClaimRewards: () => void
  onInspectDismiss: () => void
  onCardSelect: (index: number) => void
  onRecycleSelect: (cardId: string, rarity: AlbumCard['rarity']) => void
  onRecycleDeselect: (cardId: string) => void
  onEnterRecycle: () => void
  onExitRecycle: () => void
  onSelectAll: () => void
  onConfirmRecycle: () => void
  onWildCardRequest: (card: WildConfirmCard) => void
  onWildCancel: () => void
  onWildConfirm: (cardId: string) => void
}

/** Renders the presentation-only CardSetDetail modal surface. */
export function CardSetDetailView({
  isOpen,
  onClose,
  set,
  albumCardBack,
  albumFont,
  progress,
  bannerSubtitle,
  isSetComplete,
  isSetClaimed,
  isClaiming,
  claimedThisSession,
  rewardsClaimed,
  showInspectOverlay,
  showCompletedTitle,
  showWildHint,
  gridCards,
  isRecycleMode,
  starBalance,
  totalStars,
  totalCards,
  hasRecyclableCards,
  wildConfirmCard,
  onClaimRewards,
  onInspectDismiss,
  onCardSelect,
  onRecycleSelect,
  onRecycleDeselect,
  onEnterRecycle,
  onExitRecycle,
  onSelectAll,
  onConfirmRecycle,
  onWildCardRequest,
  onWildCancel,
  onWildConfirm,
}: CardSetDetailViewProps) {
  return (
    <CardSetDetailModal isOpen={isOpen} onClose={onClose}>
      <CardSetBanner
        set={set}
        owned={progress.owned}
        total={progress.total}
        albumFont={albumFont}
        bannerSubtitle={bannerSubtitle}
        isSetComplete={isSetComplete}
        isRecycleMode={isRecycleMode}
        isClaiming={isClaiming}
        rewardsClaimed={rewardsClaimed}
      />

      <CardSetClaimArea
        isSetComplete={isSetComplete}
        isSetClaimed={isSetClaimed}
        claimedThisSession={claimedThisSession}
        isClaiming={isClaiming}
        progress={progress}
        onClaimRewards={onClaimRewards}
      />

      <CardSetInspectOverlay show={showInspectOverlay} onDismiss={onInspectDismiss} />

      <CardSetCompletedTitle show={showCompletedTitle} />
      <CardSetWildHint show={showWildHint} />

      <CardSetGrid
        cards={gridCards}
        cardBackImage={albumCardBack}
        baseColor={set.baseColor}
        isRecycleMode={isRecycleMode}
        isSetComplete={isSetComplete}
        onCardSelect={onCardSelect}
        onRecycleSelect={onRecycleSelect}
        onRecycleDeselect={onRecycleDeselect}
        onWildCardRequest={onWildCardRequest}
      />

      <CardSetRecycleFooterPlacement
        isRecycleMode={isRecycleMode}
        starBalance={starBalance}
        totalStars={totalStars}
        totalCards={totalCards}
        hasRecyclableCards={hasRecyclableCards}
        onEnterRecycle={onEnterRecycle}
        onExitRecycle={onExitRecycle}
        onSelectAll={onSelectAll}
        onConfirmRecycle={onConfirmRecycle}
      />

      <CardSetWildConfirmPlacement card={wildConfirmCard} onCancel={onWildCancel} onConfirm={onWildConfirm} />
    </CardSetDetailModal>
  )
}
