import { coerceRows as coercePresentRows } from '@/backoffice/retool/shared/array'
import { asRecord, readNumber } from '@/backoffice/retool/shared/retool'
import {
  CURRENCY_FILTER_VALUES,
  PLACEMENT_TYPE_VALUES,
  PROGRESS_EVENT_VALUES,
  type ActionTarget,
  type CountryPurchaseThreshold,
  type CurrencyFilter,
  type Milestone,
  type PlacementConfig,
  type PlacementType,
  type ProgressEvent,
  type Quest,
} from './types'
import { asStringArray, coerceNullableOneOf, coerceOneOf, numOrNull, strOrEmpty, strOrNull } from './coercePrimitives'

/** Coerce a raw quest blob into a strict Quest. */
export function coerceQuest(raw: unknown): Quest {
  const record = asRecord(raw)
  return {
    id: numOrNull(record.id),
    translationKey: strOrNull(record.translationKey),
    name: strOrEmpty(record.name),
    displayName: strOrEmpty(record.displayName),
    displayDescription: strOrNull(record.displayDescription),
    progressEvent: coerceProgressEvent(record.progressEvent),
    unitsToCompletion: readNumber(record.unitsToCompletion),
    currencyFilter: coerceCurrencyFilter(record.currencyFilter),
    minWager: strOrNull(record.minWager),
    suppliers: asStringArray(record.suppliers),
    gameCodes: asStringArray(record.gameCodes),
    gameTypes: asStringArray(record.gameTypes),
    ranking: readNumber(record.ranking),
    actionUrl: strOrNull(record.actionUrl),
    rewardIconUrl: strOrNull(record.rewardIconUrl),
    rewardCodes: asStringArray(record.rewardCodes),
    randomRewardCodes: asStringArray(record.randomRewardCodes),
    xpVariantCode: strOrNull(record.xpVariantCode),
    minAmount: strOrNull(record.minAmount),
    purchaseCurrency: strOrNull(record.purchaseCurrency),
    purchaseOfferTemplateCode: strOrNull(record.purchaseOfferTemplateCode),
    countryPurchaseThresholds: coerceThresholds(record.countryPurchaseThresholds),
    minEntryFee: strOrNull(record.minEntryFee),
    maxRank: numOrNull(record.maxRank),
    actionTargets: Array.isArray(record.actionTargets)
      ? coercePresentRows(record.actionTargets, coerceActionTarget)
      : [],
    draftRewards: [],
  }
}

/** Coerce a raw milestone blob into a strict Milestone. */
export function coerceMilestone(raw: unknown): Milestone {
  const record = asRecord(raw)
  return {
    id: numOrNull(record.id),
    progressRequiredPercentage: readNumber(record.progressRequiredPercentage, 100),
    rewardIconUrl: strOrEmpty(record.rewardIconUrl),
    rewardCodes: asStringArray(record.rewardCodes),
    randomRewardCodes: asStringArray(record.randomRewardCodes),
    draftRewards: [],
  }
}

/** Coerce a raw action-target blob; returns null for unrecognised shapes. */
export function coerceActionTarget(raw: unknown): ActionTarget | null {
  const record = asRecord(raw)
  switch (record.type) {
    case 'QUESTLINE':
      return { type: 'QUESTLINE', templateCode: strOrEmpty(record.templateCode) }
    case 'CHAIN_OFFER':
      return { type: 'CHAIN_OFFER', templateCode: strOrEmpty(record.templateCode) }
    case 'PURCHASE_OFFER':
      return { type: 'PURCHASE_OFFER', offerCode: strOrEmpty(record.offerCode) }
    case 'URL':
      return { type: 'URL', url: strOrEmpty(record.url) }
    case 'GAME':
      return {
        type: 'GAME',
        gameCodes: asStringArray(record.gameCodes),
        supplierCodes: asStringArray(record.supplierCodes),
        gameTypes: asStringArray(record.gameTypes),
      }
    default:
      return null
  }
}

/** Coerce a raw placement blob into a strict PlacementConfig. */
export function coercePlacement(raw: unknown): PlacementConfig {
  const record = asRecord(raw)
  const theme = strOrEmpty(record.theme)
  return {
    id: numOrNull(record.id),
    placementTemplateId: readNumber(record.placementTemplateId),
    type: coercePlacementType(record.type),
    theme: theme.length > 0 ? theme : 'default',
    url1: strOrNull(record.url1),
    url2: strOrNull(record.url2),
  }
}

function coerceProgressEvent(value: unknown): ProgressEvent {
  return coerceOneOf(value, PROGRESS_EVENT_VALUES, 'PLAY')
}

function coercePlacementType(value: unknown): PlacementType {
  return coerceOneOf(value, PLACEMENT_TYPE_VALUES, 'HOME_ICON')
}

function coerceCurrencyFilter(value: unknown): CurrencyFilter | null {
  return coerceNullableOneOf(value, CURRENCY_FILTER_VALUES)
}

function coerceThresholds(value: unknown): CountryPurchaseThreshold[] {
  return Array.isArray(value) ? coercePresentRows(value, coerceThreshold) : []
}

function coerceThreshold(item: unknown): CountryPurchaseThreshold | null {
  const record = asRecord(item)
  const currency = strOrEmpty(record.currency)
  const minAmount = strOrEmpty(record.minAmount)
  if (currency.length === 0) return null
  return { currency, minAmount }
}
