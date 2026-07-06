/**
 * usePurchaseFlow
 *
 * Owns the ShopNewPage post-purchase state machine: checkout -> success ->
 * (wheel) -> (cards) -> top-up/play-now exit. Reward delivery (wallet
 * crediting from the bundle wheel, Lucky Drop rolls) is part of the flow and
 * lives here so the page only renders. Stage progression is centralized in a
 * single ordered `advanceFlow` step shared by every overlay close handler.
 */

import { useCallback, useRef, useState, type RefObject } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrandId } from '@/app/brands'
import { playAppSound } from '@/app/audio/appAudioManager'
import { buildGameRoute } from '@/app/config/routes'
import type { CheckoutOffer } from '@/app/components/dialogs/CheckoutDialog/CheckoutDialog'
import { getPlayNowGameCode, PLAY_NOW_BRANDS } from '@/app/data/prototypes/playNowGame'
import { useFreeSpinsActions } from '@/app/stores/offers/useFreeSpinsStore'
import { useLuckyDropActions, type LuckyDrop } from '@/app/stores/offers/useLuckyDropStore'
import { useShopNewActions } from '@/app/stores/offers/useShopNewStore'
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import type { ShopNewOffer, SpecialOfferConfig, WheelReward } from '@/app/types/shopNew'
import {
  POST_PURCHASE_TOP_UP_ID,
  createPostPurchaseTopUpOffer,
  hasRewardStageAfter,
  nextRewardStage,
  toCheckoutOffer,
  type RewardStage,
} from '@/app/pages/ShopNewPage/purchaseFlowModel'
import { logger } from '@/shared/logger'

/** Post-purchase flow stages (wheel/cards deliver bundle extras). */
export type PurchaseFlowStage = 'idle' | 'checkout' | 'success' | 'wheel' | 'cards'

function resetAppScrollTop() {
  const scrollContainer = document.querySelector<HTMLElement>('[data-testid="app-scroll-container"]')
  if (!scrollContainer) return
  scrollContainer.scrollTop = 0
  scrollContainer.scrollLeft = 0
}

/** Credits a bundle random-reward prize (wheel or chest) to the wallet. */
function useWheelRewardCredit() {
  const { addGC, addSC } = useWalletActions()
  const { grantSpins } = useFreeSpinsActions()

  return useCallback(
    (reward: WheelReward) => {
      if (reward.type === 'gc') addGC(reward.amount)
      if (reward.type === 'sc') addSC(reward.amount)
      // Free SC Spins prizes arm a fresh spins offer (same delivery path as
      // daily/streak grants) — a sold reward must actually be delivered.
      if (reward.type === 'spins') grantSpins('shop-random-reward-spins', reward.amount)
      if (reward.type === 'gc_sc') {
        const scAmount: unknown = reward.scAmount
        if (typeof scAmount !== 'number') {
          logger.error('Combined wheel reward is missing scAmount:', reward)
          return
        }
        addGC(reward.amount)
        addSC(scAmount)
      }
    },
    [addGC, addSC, grantSpins],
  )
}

interface PostPurchaseUpsell {
  showUpsell: boolean
  lastPurchasedOffer: ShopNewOffer | null
  rememberPurchase: (offer: ShopNewOffer) => void
  requestUpsell: () => void
  handleUpsellAccept: () => void
  handleUpsellDismiss: () => void
}

/**
 * Owns the post-reward top-up upsell shown to non-play-now buyers.
 *
 * @param onBuy - Ref to the current buy handler, started by the top-up offer.
 *   A ref breaks the cycle with the stage machine, which calls back into the
 *   upsell to remember purchases and request the upsell.
 */
function usePostPurchaseUpsell(onBuy: RefObject<(offer: ShopNewOffer) => void>): PostPurchaseUpsell {
  const [showUpsell, setShowUpsell] = useState(false)
  const [lastPurchasedOffer, setLastPurchasedOffer] = useState<ShopNewOffer | null>(null)

  const handleUpsellAccept = useCallback(() => {
    setShowUpsell(false)
    if (!lastPurchasedOffer) return
    onBuy.current(createPostPurchaseTopUpOffer(lastPurchasedOffer))
  }, [lastPurchasedOffer, onBuy])

  const handleUpsellDismiss = useCallback(() => {
    setShowUpsell(false)
  }, [])

  return {
    showUpsell,
    lastPurchasedOffer,
    rememberPurchase: setLastPurchasedOffer,
    requestUpsell: useCallback(() => {
      setShowUpsell(true)
    }, []),
    handleUpsellAccept,
    handleUpsellDismiss,
  }
}

/** Owns the storefront selection highlight (independent of the flow stage). */
function useOfferSelection() {
  const [selectedOffer, setSelectedOffer] = useState<ShopNewOffer | null>(null)
  return {
    selectedOffer,
    selectOffer: setSelectedOffer,
    handleSelectOffer: useCallback((offer: ShopNewOffer) => {
      setSelectedOffer(offer)
    }, []),
    handleClearSelection: useCallback(() => {
      setSelectedOffer(null)
    }, []),
  }
}

interface StageMachineDeps {
  brandId: ReturnType<typeof useBrandId>
  navigate: ReturnType<typeof useNavigate>
  recordPurchase: (amount: number) => void
  rollForPurchase: (brandId: ReturnType<typeof useBrandId>, gcAmount: number) => LuckyDrop | null
  clearLastDrop: () => void
  grantSpins: (id: string, spinsCount: number) => void
  selectOffer: (offer: ShopNewOffer | null) => void
  rememberPurchase: (offer: ShopNewOffer) => void
  requestUpsell: () => void
}

/**
 * Core checkout -> success -> wheel -> cards -> exit state machine. Owns the
 * stage, the active/checkout offers, and the Lucky Drop result; reward
 * progression is centralized in a single `advanceFlow` step.
 */
function useStageMachine(deps: StageMachineDeps) {
  const { brandId, navigate, recordPurchase, rollForPurchase, clearLastDrop, grantSpins } = deps
  const { selectOffer, rememberPurchase, requestUpsell } = deps

  const [flowStage, setFlowStage] = useState<PurchaseFlowStage>('idle')
  const [activeOffer, setActiveOffer] = useState<ShopNewOffer | null>(null)
  const [checkoutOffer, setCheckoutOffer] = useState<CheckoutOffer | null>(null)
  const [luckyDrop, setLuckyDrop] = useState<LuckyDrop | null>(null)
  const checkoutCompletedRef = useRef(false)

  // Handle buy from any source.
  const handleBuy = useCallback(
    (offer: ShopNewOffer) => {
      checkoutCompletedRef.current = false
      if (!PLAY_NOW_BRANDS.has(brandId)) playAppSound('ui.cta')
      selectOffer(offer)
      setActiveOffer(offer)
      setCheckoutOffer(toCheckoutOffer(offer))
      setFlowStage('checkout')
    },
    [brandId, selectOffer],
  )

  // Checkout dialog closed - handles both cancel during checkout and dismiss after success.
  const handleCheckoutClose = useCallback(() => {
    setCheckoutOffer(null)
    if (flowStage !== 'checkout') return
    if (checkoutCompletedRef.current) {
      setFlowStage('success')
      return
    }
    setFlowStage('idle')
    setActiveOffer(null)
    setLuckyDrop(null)
  }, [flowStage])

  // Purchase completed - triggered by CheckoutDialog.onSuccess.
  const handlePurchaseComplete = useCallback(() => {
    if (!activeOffer) return
    // Record in store; wallet has already been credited by CheckoutDialog.
    recordPurchase(activeOffer.price)
    // Bundled Free SC Spins arm a fresh spins offer — sold extras must be
    // delivered, not just advertised on the card.
    if (activeOffer.freeSpins > 0) grantSpins(`shop-offer-${activeOffer.id}`, activeOffer.freeSpins)
    // Lucky Drop roll (brand-gated): bonus GC is credited at roll time so a
    // fast continue tap can never lose it.
    setLuckyDrop(rollForPurchase(brandId, activeOffer.goldCoins))
    rememberPurchase(activeOffer)
    selectOffer(null)
    checkoutCompletedRef.current = true
  }, [activeOffer, brandId, grantSpins, recordPurchase, rollForPurchase, rememberPurchase, selectOffer])

  // Advance to the first applicable reward stage after `from`; exit when none remain.
  const advanceFlow = useCallback(
    (from: RewardStage) => {
      if (!activeOffer) return
      const next = nextRewardStage(from, activeOffer)
      if (next) {
        setFlowStage(next)
        return
      }
      const gameCode = PLAY_NOW_BRANDS.has(brandId) ? getPlayNowGameCode(brandId) : null
      if (!PLAY_NOW_BRANDS.has(brandId) && activeOffer.id !== POST_PURCHASE_TOP_UP_ID) requestUpsell()
      setFlowStage('idle')
      setActiveOffer(null)
      setLuckyDrop(null)
      clearLastDrop()
      if (gameCode) {
        resetAppScrollTop()
        void navigate(buildGameRoute(gameCode, brandId))
        window.requestAnimationFrame(resetAppScrollTop)
      }
    },
    [activeOffer, brandId, clearLastDrop, navigate, requestUpsell],
  )

  return {
    flowStage,
    activeOffer,
    checkoutOffer,
    luckyDrop,
    handleBuy,
    handleCheckoutClose,
    handlePurchaseComplete,
    advanceFlow,
  }
}

/**
 * Drives the ShopNewPage purchase flow: state, reward delivery, and the
 * centralized stage progression. Composes the stage machine, storefront
 * selection, the post-reward upsell, and bundle-wheel crediting. Consumed by
 * `ShopNewPage`, which renders the overlays from the returned state and wires
 * close handlers to the returned advance handlers.
 *
 * @returns Flow state (`flowStage`, `activeOffer`, `checkoutOffer`,
 *   `selectedOffer`, `luckyDrop`, `showUpsell`, `lastPurchasedOffer`), the
 *   buy/select/close handlers, and `playNowLabelAfter` for overlay CTA labels.
 * @example
 * const flow = usePurchaseFlow()
 * flow.handleBuy(offer)
 */
export function usePurchaseFlow() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const { recordPurchase } = useShopNewActions()
  const { rollForPurchase, clearLastDrop } = useLuckyDropActions()
  const { grantSpins } = useFreeSpinsActions()

  const selection = useOfferSelection()
  const handleWheelComplete = useWheelRewardCredit()

  // Stable ref to the buy handler; lets the upsell start a top-up without a
  // declaration cycle against the machine that owns `handleBuy`.
  const handleBuyRef = useRef<(offer: ShopNewOffer) => void>(() => undefined)
  const upsell = usePostPurchaseUpsell(handleBuyRef)

  const machine = useStageMachine({
    brandId,
    navigate,
    recordPurchase,
    rollForPurchase,
    clearLastDrop,
    grantSpins,
    selectOffer: selection.selectOffer,
    rememberPurchase: upsell.rememberPurchase,
    requestUpsell: upsell.requestUpsell,
  })
  const { activeOffer, advanceFlow } = machine
  const { handleBuy } = machine
  handleBuyRef.current = handleBuy

  const handleSpecialOfferBuy = useCallback(
    (config: SpecialOfferConfig) => {
      handleBuy(config.offer)
    },
    [handleBuy],
  )

  // Reward overlay close handlers - each advances the shared flow machine.
  const handleSuccessComplete = useCallback(() => {
    advanceFlow('success')
  }, [advanceFlow])
  const handleWheelClose = useCallback(() => {
    advanceFlow('wheel')
  }, [advanceFlow])
  const handleCardsClose = useCallback(() => {
    advanceFlow('cards')
  }, [advanceFlow])

  /**
   * Returns the overlay CTA label for the close button after a reward stage.
   * `'Play now'` when the brand is a play-now brand and no reward stage
   * remains after `stage`; otherwise `undefined` (the overlay uses its default).
   *
   * @param stage - The reward overlay currently showing.
   * @returns `'Play now'` or `undefined`.
   */
  const playNowLabelAfter = useCallback(
    (stage: RewardStage): string | undefined => {
      if (!PLAY_NOW_BRANDS.has(brandId) || !activeOffer) return undefined
      return hasRewardStageAfter(stage, activeOffer) ? undefined : 'Play now'
    },
    [activeOffer, brandId],
  )

  return {
    // State
    flowStage: machine.flowStage,
    activeOffer,
    checkoutOffer: machine.checkoutOffer,
    showUpsell: upsell.showUpsell,
    lastPurchasedOffer: upsell.lastPurchasedOffer,
    selectedOffer: selection.selectedOffer,
    luckyDrop: machine.luckyDrop,
    // Handlers
    handleBuy,
    handleSpecialOfferBuy,
    handleSelectOffer: selection.handleSelectOffer,
    handleClearSelection: selection.handleClearSelection,
    handleCheckoutClose: machine.handleCheckoutClose,
    handlePurchaseComplete: machine.handlePurchaseComplete,
    handleSuccessComplete,
    handleWheelComplete,
    handleWheelClose,
    handleCardsClose,
    handleUpsellAccept: upsell.handleUpsellAccept,
    handleUpsellDismiss: upsell.handleUpsellDismiss,
    // Derived
    playNowLabelAfter,
    createPostPurchaseTopUpOffer,
  }
}
