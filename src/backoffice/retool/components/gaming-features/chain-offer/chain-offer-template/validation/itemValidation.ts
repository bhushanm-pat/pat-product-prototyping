import type { ChainOfferItem } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import {
  hasMixedMultiplePurchaseMode,
  MULTIPLE_PURCHASE_COMBINATION_ERROR,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/itemTypeMode'
import {
  hasRewardListErrors,
  validateRewardList,
  type RewardListErrors,
  type RewardListValidationConfig,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'

const ITEM_NAME_MAX = 128
const MAX_ITEMS = 20

/** Validation bounds for the FREE-item rewards-picker.
 *  Match prod ChainOffersRewardEngineEnabled saveCO.js:28-39 — every reward
 *  type is allowed, no per-type cap, monetary bounds match RewardTemplates. */
export const CHAIN_OFFER_REWARD_VALIDATION_CONFIG: RewardListValidationConfig = {
  maxRandomRewards: 3,
  gcMax: 10_000_000,
  scMax: 10_000,
}

/** Per-item errors — flattened by field. */
export interface ItemErrors {
  name?: string
  type?: string
  /** FREE items that carry no reward atom + no rewardCode (saveCO.js freeInvalid). */
  freeOfferRequired?: string
  /** FREE-item draft-reward errors emitted by the shared rewards-picker. */
  rewardErrors?: RewardListErrors
  /** PURCHASE / MULTIPLE_PURCHASE items missing the required purchase
   *  offer template code (saveCO.js purchaseInvalid rule). */
  purchaseOfferRequired?: string
  /** MULTIPLE_PURCHASE templates: this item duplicates another item's
   *  purchaseOfferTemplateCode (mirrors prod disabledByIndex). */
  purchaseOfferDuplicate?: string
  /** Figma map: at least one of locked/unlocked/claimed missing. */
  offerImagesRequired?: string
}

/** Error target owned by the full template validator. */
export interface ItemErrorTarget {
  items?: string
  itemErrors: Map<number, ItemErrors>
}

const ITEM_ERROR_KEYS: readonly (keyof ItemErrors)[] = [
  'name',
  'type',
  'freeOfferRequired',
  'purchaseOfferRequired',
  'purchaseOfferDuplicate',
  'offerImagesRequired',
]

/** True when a single item has errors. */
export function hasItemErrors(error: ItemErrors): boolean {
  if (hasPresentMessageInFields(error, ITEM_ERROR_KEYS)) return true
  if (error.rewardErrors !== undefined && hasRewardListErrors(error.rewardErrors)) return true
  return false
}

/** Populate itemErrors and the multi-purchase production mode checks. */
export function assignItemErrors(errors: ItemErrorTarget, items: ChainOfferItem[], isFigmaMap: boolean): void {
  if (items.length === 0) {
    errors.items = 'At least one map item is required.'
    return
  }
  if (items.length > MAX_ITEMS) {
    errors.items = `At most ${String(MAX_ITEMS)} map items are allowed.`
    return
  }
  if (hasMixedMultiplePurchaseMode(items)) {
    errors.items = MULTIPLE_PURCHASE_COMBINATION_ERROR
  }
  // MULTIPLE_PURCHASE templates require unique purchase-offer codes across
  // items (mirrors prod COMapItemContentContainer.rsx:497-499 disabledByIndex
  // — `items[0].type == 'MULTIPLE_PURCHASE'` is the literal trigger).
  const isMultiTemplate = items[0]?.type === 'MULTIPLE_PURCHASE'
  const seen = new Map<string, number>()
  items.forEach((item, index) => {
    const itemErrors = validateItem(item, isFigmaMap)
    if (isMultiTemplate && item.type === 'MULTIPLE_PURCHASE') {
      const code = item.content[0]?.purchaseOfferTemplateCode ?? null
      if (code !== null && code.length > 0) {
        if (seen.has(code)) {
          itemErrors.purchaseOfferDuplicate =
            'This purchase offer is already used by another item in this multiple-purchase template.'
        } else {
          seen.set(code, index)
        }
      }
    }
    if (hasItemErrors(itemErrors)) errors.itemErrors.set(index, itemErrors)
  })
}

/**
 * Validate a single map item.
 *
 * - FREE items: at least one reward atom or persisted rewardCode is required
 *   (saveCO.js freeInvalid rule); per-atom validation runs through the shared
 *   rewards-picker validator.
 * - PURCHASE / MULTIPLE_PURCHASE items: exactly one PURCHASE_OFFER row in
 *   content[] with purchaseOfferTemplateCode set (saveCO.js purchaseInvalid
 *   rule). The editor enforces the single-row shape; here we only check the
 *   code is present.
 * - Figma map (any item type) requires locked/unlocked/claimed images.
 */
export function validateItem(item: ChainOfferItem, isFigmaMap = false): ItemErrors {
  const out: ItemErrors = {}
  if (item.name.trim().length === 0) out.name = 'Item name is required.'
  else if (item.name.length > ITEM_NAME_MAX) {
    out.name = `Item name must be at most ${String(ITEM_NAME_MAX)} characters.`
  }
  if (item.type !== 'FREE' && item.type !== 'PURCHASE' && item.type !== 'MULTIPLE_PURCHASE') {
    out.type = 'Item type is invalid.'
  }
  if (item.type === 'FREE') {
    assignFreeItemErrors(out, item)
  } else {
    assignPurchaseItemErrors(out, item)
  }
  if (isFigmaMap) {
    const images = item.images
    if (images === null || images.locked === null || images.unlocked === null || images.claimed === null) {
      out.offerImagesRequired = 'Figma map requires locked, unlocked and claimed offer images.'
    }
  }
  return out
}

/** Apply FREE-only item rules: at-least-one-reward + per-atom validation. */
function assignFreeItemErrors(out: ItemErrors, item: ChainOfferItem): void {
  if (item.draftRewards.length === 0 && item.rewardCodes.length === 0) {
    out.freeOfferRequired = 'FREE items require at least one reward.'
  }
  if (item.draftRewards.length > 0) {
    const rewardErrors = validateRewardList(item.draftRewards, CHAIN_OFFER_REWARD_VALIDATION_CONFIG)
    if (hasRewardListErrors(rewardErrors)) out.rewardErrors = rewardErrors
  }
}

/** Apply PURCHASE / MULTIPLE_PURCHASE rules: required offer template code. */
function assignPurchaseItemErrors(out: ItemErrors, item: ChainOfferItem): void {
  const head = item.content[0]
  const code = head?.purchaseOfferTemplateCode ?? null
  if (code === null || code.length === 0) {
    out.purchaseOfferRequired = 'Pick a purchase offer template.'
  }
}
