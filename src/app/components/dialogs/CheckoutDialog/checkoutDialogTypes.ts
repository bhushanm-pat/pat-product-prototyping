/** Offer payload accepted by the shared checkout dialog. */
export interface CheckoutOffer {
  title: string
  gcAmount: number
  scAmount: number
  freeSpins?: number
  price: number
  currency: string
  oldPrice?: number
}

/** Checkout dialog public props. */
export interface CheckoutDialogProps {
  isOpen: boolean
  offer: CheckoutOffer | null
  onClose: () => void
  /** Called once when payment succeeds, after wallet is credited. */
  onSuccess?: () => void
  /** Optional label for the success state action. */
  successCtaLabel?: string
  /** Optional success title. */
  successTitle?: string
  /** Optional success body. Pass null to hide it. */
  successBodyText?: string | null
  /** Optional success-state footnote. Pass null to hide it. */
  successSmallText?: string | null
  /** Controls purchase-state fine print. Contextual prototypes can hide it. */
  showLegalText?: boolean
}

/** Runtime phase for checkout state views. */
export type CheckoutPhase = 'in_progress' | 'success' | 'failed'
