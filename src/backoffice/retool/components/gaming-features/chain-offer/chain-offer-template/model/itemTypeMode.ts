import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { blankItem, blankOffer, type ChainOfferItem, type ChainOfferItemType } from './types'

/** User-facing validation copy for mixed multiple-purchase map-item modes. */
export const MULTIPLE_PURCHASE_COMBINATION_ERROR =
  'Multiple purchases cannot be combined with free or purchase map items.'

const TYPE_OPTIONS: readonly {
  value: ChainOfferItemType
  label: string
}[] = [
  { value: 'FREE', label: 'Free' },
  { value: 'PURCHASE', label: 'Purchase' },
  { value: 'MULTIPLE_PURCHASE', label: 'Multiple purchase' },
]

/**
 * Production treats MULTIPLE_PURCHASE as a template-wide mode: either every
 * map item is MULTIPLE_PURCHASE or no map item is. Disable only options blocked
 * by other items so the current item can always switch away from its own mode.
 */
export function itemTypeOptionsFor(items: readonly ChainOfferItem[], currentIndex: number): readonly SelectOption[] {
  const otherItems = items.filter((_, i) => i !== currentIndex)
  const hasOtherMultiple = otherItems.some((it) => it.type === 'MULTIPLE_PURCHASE')
  const hasOtherNonMultiple = otherItems.some((it) => it.type !== 'MULTIPLE_PURCHASE')

  return TYPE_OPTIONS.map((opt) => ({
    ...opt,
    disabled: opt.value === 'MULTIPLE_PURCHASE' ? hasOtherNonMultiple : hasOtherMultiple,
  }))
}

/** Returns true when a template mixes MULTIPLE_PURCHASE with any other item type. */
export function hasMixedMultiplePurchaseMode(items: readonly ChainOfferItem[]): boolean {
  const hasMultiple = items.some((it) => it.type === 'MULTIPLE_PURCHASE')
  const hasNonMultiple = items.some((it) => it.type !== 'MULTIPLE_PURCHASE')
  return hasMultiple && hasNonMultiple
}

/** Coerce a raw Select value into the canonical ChainOfferItemType union. */
export function parseItemType(raw: string): ChainOfferItemType {
  if (raw === 'PURCHASE') return 'PURCHASE'
  if (raw === 'MULTIPLE_PURCHASE') return 'MULTIPLE_PURCHASE'
  return 'FREE'
}

/**
 * Build the patch that changes a map item's type. Switching types resets
 * type-specific state so the editor never carries half-FREE / half-PURCHASE
 * data into the save payload.
 */
export function switchItemTypePatch(item: ChainOfferItem, raw: string): Partial<ChainOfferItem> {
  const next = parseItemType(raw)
  if (next === 'FREE') {
    return { type: next, content: [] }
  }
  const existing = item.content.find(
    (offer) =>
      offer.type === 'PURCHASE_OFFER' ||
      (offer.purchaseOfferTemplateCode !== null && offer.purchaseOfferTemplateCode.length > 0),
  )
  const seed =
    existing !== undefined
      ? {
          ...blankOffer('PURCHASE_OFFER'),
          ...existing,
          type: 'PURCHASE_OFFER' as const,
        }
      : blankOffer('PURCHASE_OFFER')
  return {
    type: next,
    content: [seed],
    draftRewards: [],
    rewardCodes: [],
  }
}

/** New items inherit production's all-multiple mode when that mode is active. */
export function blankItemForAppend(items: readonly ChainOfferItem[]): ChainOfferItem {
  const next = blankItem(items.length + 1)
  if (items.length > 0 && !hasMixedMultiplePurchaseMode(items)) {
    const allMultiple = items.every((it) => it.type === 'MULTIPLE_PURCHASE')
    if (allMultiple) {
      return {
        ...next,
        type: 'MULTIPLE_PURCHASE',
        content: [blankOffer('PURCHASE_OFFER')],
      }
    }
  }
  return next
}
