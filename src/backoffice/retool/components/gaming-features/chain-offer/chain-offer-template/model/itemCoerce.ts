import {
  asRecord,
  readNullableNumber,
  readNullableString,
  readOneOf,
  readString,
} from '@/backoffice/retool/shared/retool'
import { asNumberArray } from '@/backoffice/retool/shared/list'
import type {
  ButtonImages,
  ChainOfferItem,
  ChainOfferItemOffer,
  ChainOfferItemOfferType,
  ChainOfferItemType,
  OfferImages,
} from './types'
import { asInt } from './coercePrimitives'

const VALID_OFFER_TYPES: readonly ChainOfferItemOfferType[] = [
  'GC',
  'SC',
  'FREE_SPINS',
  'PURCHASE_OFFER',
  'RANDOM_REWARD',
  'THIRD_PARTY',
  'CARD',
  'UNKNOWN',
]

/** Coerce a raw map-item blob into a typed ChainOfferItem. */
export function coerceItem(raw: unknown): ChainOfferItem {
  const r = asRecord(raw)
  const type: ChainOfferItemType =
    r.type === 'PURCHASE' ? 'PURCHASE' : r.type === 'MULTIPLE_PURCHASE' ? 'MULTIPLE_PURCHASE' : 'FREE'
  const rawContent = Array.isArray(r.content) ? r.content.map(coerceOffer) : []
  const isFree = type === 'FREE'
  // FREE items surface rewards exclusively through rewardCodes/draftRewards.
  // PURCHASE items bind one PURCHASE_OFFER row, even when legacy rows load.
  const rewardCodes = isFree ? collectRewardCodes(rawContent) : []
  const content = isFree ? [] : normalisePurchaseContent(rawContent)
  return {
    id: readNullableNumber(r.id),
    code: readNullableString(r.code),
    position: asInt(r.position, 1),
    name: readString(r.name),
    type,
    displayTagline: readNullableString(r.displayTagline),
    displayTitle: readNullableString(r.displayTitle),
    displayDescription: readNullableString(r.displayDescription),
    backgroundImageUrl: readNullableString(r.backgroundImageUrl),
    smallOpenIconUrl: readNullableString(r.smallOpenIconUrl),
    largeOpenIconUrl: readNullableString(r.largeOpenIconUrl),
    smallDoneIconUrl: readNullableString(r.smallDoneIconUrl),
    largeDoneIconUrl: readNullableString(r.largeDoneIconUrl),
    images: coerceOfferImages(r.images),
    buttonImages: coerceButtonImages(r.buttonImages),
    content,
    rewardCodes,
    draftRewards: [],
  }
}

/** Coerce a raw content[] entry into a typed ChainOfferItemOffer. */
function coerceOffer(raw: unknown): ChainOfferItemOffer {
  const r = asRecord(raw)
  const t = typeof r.type === 'string' ? r.type : 'UNKNOWN'
  const type = readOneOf(t, VALID_OFFER_TYPES, 'UNKNOWN')
  return {
    id: readNullableNumber(r.id),
    code: readNullableString(r.code),
    type,
    randomRewardIds: [...asNumberArray(r.randomRewardIds)],
    purchaseOfferTemplateCode: readNullableString(r.purchaseOfferTemplateCode),
    rewardCode: readNullableString(r.rewardCode),
    thirdPartyRewardCode: readNullableString(r.thirdPartyRewardCode),
  }
}

/** Normalise PURCHASE-item content[] to exactly one PURCHASE_OFFER row. */
function normalisePurchaseContent(offers: readonly ChainOfferItemOffer[]): ChainOfferItemOffer[] {
  const withCode = offers.find((o) => o.purchaseOfferTemplateCode !== null && o.purchaseOfferTemplateCode.length > 0)
  if (withCode !== undefined) {
    return [{ ...withCode, type: 'PURCHASE_OFFER' }]
  }
  const firstPurchase = offers.find((o) => o.type === 'PURCHASE_OFFER')
  if (firstPurchase !== undefined) return [firstPurchase]
  return [
    {
      id: null,
      code: null,
      type: 'PURCHASE_OFFER',
      randomRewardIds: [],
      purchaseOfferTemplateCode: null,
      rewardCode: null,
      thirdPartyRewardCode: null,
    },
  ]
}

/** Harvest unique reward codes from a content[] list. */
function collectRewardCodes(offers: readonly ChainOfferItemOffer[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const o of offers) {
    if (o.rewardCode !== null && o.rewardCode.length > 0 && !seen.has(o.rewardCode)) {
      seen.add(o.rewardCode)
      out.push(o.rewardCode)
    }
  }
  return out
}

/** Coerce a raw offer-images blob into a typed OfferImages or null. */
function coerceOfferImages(raw: unknown): OfferImages | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const r = asRecord(raw)
  const locked = readNullableString(r.locked)
  const unlocked = readNullableString(r.unlocked)
  const claimed = readNullableString(r.claimed)
  if (locked === null && unlocked === null && claimed === null) return null
  return { locked, unlocked, claimed }
}

/** Coerce a raw button-images blob into a typed ButtonImages or null. */
function coerceButtonImages(raw: unknown): ButtonImages | null {
  if (raw === null || raw === undefined || typeof raw !== 'object') return null
  const r = asRecord(raw)
  const defaultImage = readNullableString(r.defaultImage ?? r.default_image)
  const hover = readNullableString(r.hover)
  const active = readNullableString(r.active)
  const disabled = readNullableString(r.disabled)
  const claimed = readNullableString(r.claimed)
  if (defaultImage === null && hover === null && active === null && disabled === null && claimed === null) return null
  return { defaultImage, hover, active, disabled, claimed }
}
