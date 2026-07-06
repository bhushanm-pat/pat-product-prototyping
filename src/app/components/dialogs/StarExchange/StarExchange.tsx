/**
 * StarExchange
 *
 * Dialog for spending Stars currency on card packs.
 * Features a cosmic purple hero, flying star recycle animation,
 * quick recycle section, and pack purchase grid.
 *
 * @example
 * ```tsx
 * <StarExchange isOpen={shopOpen} onClose={() => setShopOpen(false)} />
 * ```
 */

import { useCallback, useState } from 'react'
import { Modal } from '@/app/components/ui'
import { useAlbumActions, useStarBalance } from '@/app/stores/albums/useAlbumStore'
import {
  PACK_DEFINITIONS,
  STAR_PACK_PRICES,
  getStarPurchasablePackTypes,
  useCardPackActions,
} from '@/app/stores/cards/useCardPackStore'
import type { PackType } from '@/app/stores/cards/useCardPackStore'
import { STAR_VALUES, useAlbumRecyclableSummary } from '@/app/stores/cards/useCardSelectionStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { getLivePromos } from '@/shared/gamification/albumPromos'
import { shouldShowStarRecycleSection } from './StarExchange.model'
import {
  EmptyStarExchangeMessage,
  FlyingStarsLayer,
  PackShop,
  QuickRecycleCard,
  StarExchangeHero,
  StarExchangeInfoPanel,
} from './StarExchange.parts'
import { useStarRecycleAnimation } from './useStarRecycleAnimation'
import { WildCardShopRow } from './WildCardShopRow'
import './StarExchange.css'

/* ═══════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════ */

const PURCHASABLE_PACKS: readonly PackType[] = getStarPurchasablePackTypes()

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */

interface StarExchangeProps {
  isOpen: boolean
  onClose: () => void
}

/* ═══════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Star Exchange mock UI surface.
 *
 * @param props - Dialog visibility and close handling props.
 * @param props.isOpen - Whether the Star Exchange modal is open.
 * @param props.onClose - Callback invoked when the dialog should close.
 * @returns JSX for the mock mobile casino experience.
 */
export function StarExchange({ isOpen, onClose }: StarExchangeProps) {
  const balance = useStarBalance()
  const { recycleCards } = useAlbumActions()
  const { purchaseWithStars } = useCardPackActions()
  const recycleSummary = useAlbumRecyclableSummary()
  const album = useActiveAlbum()
  const promos = usePromoSchedule()
  const { nowMs } = useCurrentTime({ enabled: isOpen })

  // Live Double Stars window for the active album: drives the event chip and
  // the per-rarity rate display so the promised values match the credit.
  const doubleStars = album
    ? (getLivePromos(promos, albumCodeFromAlbumId(album.id), nowMs).find((p) => p.type === 'double-stars') ?? null)
    : null
  const starMultiplier = doubleStars?.param ?? 1

  const [showInfo, setShowInfo] = useState(false)
  const {
    dialogRef,
    starTargetRef,
    recycleValueRef,
    isRecycling,
    hasRecycled,
    flyingStars,
    numberPops,
    displayStars,
    displayCards,
    displaySets,
    displayBalance,
    handleRecycleAll,
    resetRecycleAnimationState,
  } = useStarRecycleAnimation({ balance, isOpen, recycleCards, recycleSummary })

  const handleClose = useCallback(() => {
    resetRecycleAnimationState()
    onClose()
  }, [resetRecycleAnimationState, onClose])

  const handleToggleInfo = useCallback(() => {
    setShowInfo((prev) => !prev)
  }, [])

  /* Purchase pack */
  const handlePurchase = useCallback(
    (packType: PackType) => {
      const success = purchaseWithStars(packType)
      if (success) {
        handleClose()
      }
    },
    [purchaseWithStars, handleClose],
  )

  const showRecycleSection = shouldShowStarRecycleSection(displayCards, isRecycling, hasRecycled)
  const packItems = PURCHASABLE_PACKS.map((packType) => {
    const def = PACK_DEFINITIONS[packType]
    const price = STAR_PACK_PRICES[packType] ?? 0

    return {
      packType,
      image: def.image,
      displayName: def.displayName,
      cardCount: def.cardCount,
      price,
      canAfford: balance >= price,
    }
  })

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size='sm'
      showCloseButton
      closeButtonClassName='pf-star-exchange__close-btn'
    >
      <Modal.Content className='pf-star-exchange'>
        <div ref={dialogRef} className='pf-star-exchange__inner'>
          <FlyingStarsLayer flyingStars={flyingStars} />
          <StarExchangeHero
            displayBalance={displayBalance}
            numberPops={numberPops}
            starTargetRef={starTargetRef}
            onToggleInfo={handleToggleInfo}
          />

          <div className='pf-star-exchange__body'>
            {showRecycleSection && (
              <QuickRecycleCard
                displayCards={displayCards}
                displaySets={displaySets}
                displayStars={displayStars}
                hasRecycled={hasRecycled}
                isRecycling={isRecycling}
                liveDoubleStars={doubleStars}
                nowMs={nowMs}
                recycleValueRef={recycleValueRef}
                onRecycleAll={handleRecycleAll}
              />
            )}

            <WildCardShopRow onClose={onClose} />
            <PackShop packs={packItems} onPurchase={handlePurchase} />

            {!showRecycleSection && balance === 0 && <EmptyStarExchangeMessage />}
            <StarExchangeInfoPanel show={showInfo} starMultiplier={starMultiplier} starValues={STAR_VALUES} />
          </div>
        </div>
      </Modal.Content>
    </Modal>
  )
}
