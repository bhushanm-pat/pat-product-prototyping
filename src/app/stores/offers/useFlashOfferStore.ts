/**
 * Flash Offer Store
 *
 * Manages the flash offer lifecycle: trigger -> pending -> showing -> checkout/purchase -> idle.
 * Handles timer pause/resume during checkout flow.
 *
 * @example
 * ```tsx
 * const { status, offer, expiresAt } = useFlashOfferData()
 * const { triggerEvaluation, startCheckout, confirmPurchase } = useFlashOfferActions()
 * const isVisible = useIsFlashOfferVisible()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { ResolvedFlashOffer, FlashOfferStatus } from '@/app/types/flash-offer'
import { pickRandomFlashOffer } from '@/app/data/getFlashOffers'

/** Delay before showing the offer (simulates server round-trip) */
const PENDING_DELAY_MS = 800

/** Mock payment processing time */
const PROCESSING_DELAY_MS = 1500

type FlashOfferTimeoutId = ReturnType<typeof setTimeout>

let pendingShowTimeoutId: FlashOfferTimeoutId | null = null
let processingTimeoutId: FlashOfferTimeoutId | null = null
let statusResetTimeoutId: FlashOfferTimeoutId | null = null

function clearTimeoutId(timeoutId: FlashOfferTimeoutId | null): null {
  if (timeoutId !== null) {
    clearTimeout(timeoutId)
  }
  return null
}

function clearPendingShowTimeout(): void {
  pendingShowTimeoutId = clearTimeoutId(pendingShowTimeoutId)
}

function clearProcessingTimeout(): void {
  processingTimeoutId = clearTimeoutId(processingTimeoutId)
}

function clearStatusResetTimeout(): void {
  statusResetTimeoutId = clearTimeoutId(statusResetTimeoutId)
}

function clearFlashOfferTimeouts(): void {
  clearPendingShowTimeout()
  clearProcessingTimeout()
  clearStatusResetTimeout()
}

interface FlashOfferState {
  status: FlashOfferStatus
  offer: ResolvedFlashOffer | null
  expiresAt: number | null
  pausedRemainingMs: number | null
  /** Data for PurchaseSuccessDialog after a successful purchase */
  lastPurchase: {
    gcAmount: number
    scAmount: number
    price: number
    currency: string
  } | null
}

interface FlashOfferActions {
  triggerEvaluation: () => void
  show: () => void
  startCheckout: () => void
  cancelCheckout: () => void
  confirmPurchase: () => void
  completePurchase: () => void
  expire: () => void
  dismiss: () => void
  reset: () => void
}

type FlashOfferStore = FlashOfferState & FlashOfferActions
type FlashOfferSet = (
  partial: Partial<FlashOfferStore> | ((state: FlashOfferStore) => Partial<FlashOfferStore>),
) => void
type FlashOfferGet = () => FlashOfferStore

const INITIAL_STATE: FlashOfferState = {
  status: 'idle',
  offer: null,
  expiresAt: null,
  pausedRemainingMs: null,
  lastPurchase: null,
}

function scheduleStatusReset(get: FlashOfferGet, status: Extract<FlashOfferStatus, 'expired' | 'dismissed'>): void {
  statusResetTimeoutId = setTimeout(() => {
    statusResetTimeoutId = null
    if (get().status === status) {
      get().reset()
    }
  }, 0)
}

function createTriggerEvaluationAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['triggerEvaluation'] {
  return () => {
    if (get().status !== 'idle') return

    const offer = pickRandomFlashOffer()
    if (!offer) return

    clearPendingShowTimeout()
    set({ status: 'pending', offer, lastPurchase: null })

    pendingShowTimeoutId = setTimeout(() => {
      pendingShowTimeoutId = null
      if (get().status === 'pending') {
        get().show()
      }
    }, PENDING_DELAY_MS)
  }
}

function createShowAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['show'] {
  return () => {
    const { offer } = get()
    if (!offer) return

    set({
      status: 'showing',
      expiresAt: Date.now() + offer.ttlSeconds * 1000,
      pausedRemainingMs: null,
    })
  }
}

function createStartCheckoutAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['startCheckout'] {
  return () => {
    if (get().status !== 'showing') return

    const { expiresAt } = get()
    const remainingMs = expiresAt != null ? Math.max(0, expiresAt - Date.now()) : 0

    set({
      status: 'checkout',
      pausedRemainingMs: remainingMs,
      expiresAt: null,
    })
  }
}

function createCancelCheckoutAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['cancelCheckout'] {
  return () => {
    if (get().status !== 'checkout') return

    const { pausedRemainingMs } = get()
    set({
      status: 'showing',
      expiresAt: Date.now() + (pausedRemainingMs ?? 0),
      pausedRemainingMs: null,
    })
  }
}

function createConfirmPurchaseAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['confirmPurchase'] {
  return () => {
    if (get().status !== 'checkout') return
    clearProcessingTimeout()
    set({ status: 'processing', pausedRemainingMs: null })

    processingTimeoutId = setTimeout(() => {
      processingTimeoutId = null
      if (get().status === 'processing') {
        get().completePurchase()
      }
    }, PROCESSING_DELAY_MS)
  }
}

function createCompletePurchaseAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['completePurchase'] {
  return () => {
    clearProcessingTimeout()
    const { offer } = get()
    if (!offer) return

    set({
      status: 'purchased',
      lastPurchase: {
        gcAmount: offer.gcAmount,
        scAmount: offer.scAmount,
        price: offer.price,
        currency: offer.currency,
      },
    })
  }
}

function createExpireAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['expire'] {
  return () => {
    clearFlashOfferTimeouts()
    set({ ...INITIAL_STATE, status: 'expired' })
    scheduleStatusReset(get, 'expired')
  }
}

function createDismissAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['dismiss'] {
  return () => {
    clearFlashOfferTimeouts()
    set({ ...INITIAL_STATE, status: 'dismissed' })
    scheduleStatusReset(get, 'dismissed')
  }
}

function createResetAction(set: FlashOfferSet, get: FlashOfferGet): FlashOfferActions['reset'] {
  return () => {
    clearFlashOfferTimeouts()
    // Preserve lastPurchase so PurchaseSuccessDialog can read it after reset.
    // It gets cleared on the next triggerEvaluation() call.
    set({ ...INITIAL_STATE, lastPurchase: get().lastPurchase })
  }
}

/**
 * Provides the use Flash Offer Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useFlashOfferStore = create<FlashOfferStore>((set, get) => ({
  ...INITIAL_STATE,
  triggerEvaluation: createTriggerEvaluationAction(set, get),
  show: createShowAction(set, get),
  startCheckout: createStartCheckoutAction(set, get),
  cancelCheckout: createCancelCheckoutAction(set, get),
  confirmPurchase: createConfirmPurchaseAction(set, get),
  completePurchase: createCompletePurchaseAction(set, get),
  expire: createExpireAction(set, get),
  dismiss: createDismissAction(set, get),
  reset: createResetAction(set, get),
}))

/** Reactive data for the flash offer dialog */
export function useFlashOfferData() {
  return useFlashOfferStore(
    useShallow((state) => ({
      status: state.status,
      offer: state.offer,
      expiresAt: state.expiresAt,
      pausedRemainingMs: state.pausedRemainingMs,
      lastPurchase: state.lastPurchase,
    })),
  )
}

/** All action functions (stable references, never triggers re-render) */
export function useFlashOfferActions() {
  return useFlashOfferStore(
    useShallow((state) => ({
      triggerEvaluation: state.triggerEvaluation,
      startCheckout: state.startCheckout,
      cancelCheckout: state.cancelCheckout,
      confirmPurchase: state.confirmPurchase,
      expire: state.expire,
      dismiss: state.dismiss,
      reset: state.reset,
    })),
  )
}

/** Whether the flash offer dialog should be visible */
export function useIsFlashOfferVisible() {
  return useFlashOfferStore(
    (state) => state.status === 'showing' || state.status === 'checkout' || state.status === 'processing',
  )
}
