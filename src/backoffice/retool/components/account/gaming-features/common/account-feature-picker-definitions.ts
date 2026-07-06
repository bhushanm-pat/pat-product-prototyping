import { buildInitialPickerParams, defineCatalogBridge } from '@/backoffice/retool/shared/pickers/common'
import type { BasePickerParams, PickerBridge } from '@/backoffice/retool/shared/pickers/common'
import { isRecord, readBoolean, readStringOrNumber, toPositiveInteger } from '@/backoffice/retool/shared/retool'
import type {
  ChainOfferTemplateOption,
  ChainOfferTemplatePickerParams,
} from '@/backoffice/retool/shared/pickers/chain-offer-template-picker'
import type { LoyaltySystemOption } from '@/backoffice/retool/shared/pickers/loyalty-system-picker'
import type { QuestlineTemplateOption } from '@/backoffice/retool/shared/pickers/questline-template-picker'
import type {
  RandomRewardOption,
  RandomRewardPickerFilter,
  RandomRewardPickerParams,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import type { XpVariantOption } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import type { FeatureRow } from './types'

/** Meta-game template picker option shape used by account assignment. */
export interface MetaGameTemplateOption extends FeatureRow {
  id: string
  code: string
  name: string
  displayName: string
  active: boolean
  isAvailable: boolean
}

/** Sort columns accepted by the account meta-game template picker query. */
export type MetaGameTemplateSortColumn = 'id' | 'name' | 'code' | 'expires_after_hours'

/** Search and paging params emitted by the account meta-game template picker. */
export type MetaGameTemplatePickerParams = BasePickerParams<MetaGameTemplateSortColumn>

/** Account meta-game template picker currently applies no extra filter. */
export type MetaGameTemplatePickerFilter = null

/** Bridge contract for account meta-game template picker state and actions. */
export type MetaGameTemplatePickerBridge = PickerBridge<
  MetaGameTemplateOption,
  MetaGameTemplatePickerFilter,
  MetaGameTemplatePickerParams
>

/** Shared row coercion rules for account feature server-backed pickers. */
export const accountRandomRewardBridge = defineCatalogBridge<FeatureRow, RandomRewardOption>({
  rowToOption: (row) => randomRewardRowToOption(row),
  getCode: optionCode,
})

/** Shared row coercion rules for account chain-offer server-backed pickers. */
export const accountChainOfferBridge = defineCatalogBridge<FeatureRow, ChainOfferTemplateOption>({
  rowToOption: (row) => chainOfferRowToOption(row),
  getCode: optionCode,
})

/** Shared row coercion rules for account questline server-backed pickers. */
export const accountQuestlineBridge = defineCatalogBridge<FeatureRow, QuestlineTemplateOption>({
  rowToOption: (row) => questlineRowToOption(row),
  getCode: optionCode,
})

/** Shared row coercion rules for account loyalty-system server-backed pickers. */
export const accountLoyaltyBridge = defineCatalogBridge<FeatureRow, LoyaltySystemOption>({
  rowToOption: (row) => loyaltySystemRowToOption(row),
  getCode: optionCode,
})

/** Shared row coercion rules for account XP-balance server-backed pickers. */
export const accountXpBridge = defineCatalogBridge<FeatureRow, XpVariantOption>({
  rowToOption: (row) => xpBalanceRowToOption(row),
  getCode: optionCode,
})

/** Find a feature row by picker code from a raw row list or picker cache. */
export function findFeatureRowByPickerCode(
  source: readonly FeatureRow[] | ReadonlyMap<string, unknown>,
  code: string,
): FeatureRow | undefined {
  if (isFeatureRowMap(source)) return featureRow(source.get(code))
  return source.find((row: FeatureRow) => rowCode(row) === code)
}

/** Return a numeric id from a row field, falling back to zero when malformed. */
export function rowNumber(row: FeatureRow | undefined, key: string): number {
  return toPositiveInteger(row?.[key]) ?? 0
}

/** Build account random-reward picker params with active-template filtering. */
export function buildRandomRewardParams(filter: RandomRewardPickerFilter): RandomRewardPickerParams {
  return { ...buildBaseParams('name'), active: filter.active }
}

/** Build account chain-offer picker params with default name ordering. */
export function buildChainOfferParams(): ChainOfferTemplatePickerParams {
  return buildBaseParams('name')
}

/** Project place-puzzle template rows into the generic picker option shape. */
export function metaGameRowToOption(row: FeatureRow): MetaGameTemplateOption {
  const code = firstString(row.code, row.template_code, row.id)
  const active = valueBoolean(row.active ?? row.is_active, true)
  return {
    ...row,
    id: firstString(row.id, code),
    code,
    name: firstString(row.name, row.template_name, code),
    displayName: firstString(row.displayName, row.display_name),
    active,
    isAvailable: valueBoolean(row.isAvailable, active),
  }
}

/** Build generic first-page account picker params. */
function buildBaseParams<TSortCol extends string>(sortBy: TSortCol) {
  return buildInitialPickerParams(sortBy)
}

/** Project account random-reward SQL rows into shared picker options. */
function randomRewardRowToOption(row: FeatureRow): RandomRewardOption {
  const code = rowCode(row)
  const active = valueBoolean(row.active, true)
  const available = valueBoolean(row.available, true)
  return {
    ...row,
    id: rowId(row, code),
    code,
    name: firstString(row.name, row.displayName, code),
    displayName: valueString(row.displayName),
    active,
    isAvailable: active && available,
  }
}

/** Project account chain-offer SQL rows into shared picker options. */
function chainOfferRowToOption(row: FeatureRow): ChainOfferTemplateOption {
  const code = rowCode(row)
  const active = valueBoolean(row.isActive ?? row.is_active, true)
  return {
    ...row,
    id: rowId(row, code),
    code,
    name: firstString(row.name, row.displayName, code),
    displayName: valueString(row.displayName),
    isActive: active,
    isAvailable: valueBoolean(row.isAvailable, active),
  }
}

/** Project account questline SQL rows into shared picker options. */
function questlineRowToOption(row: FeatureRow): QuestlineTemplateOption {
  const code = rowCode(row)
  const active = valueBoolean(row.active, true)
  return {
    ...row,
    id: rowId(row, code),
    code,
    name: firstString(row.name, row.displayName, code),
    displayName: valueString(row.displayName),
    active,
    isAvailable: valueBoolean(row.isAvailable, active),
  }
}

/** Project account loyalty-system SQL rows into shared picker options. */
function loyaltySystemRowToOption(row: FeatureRow): LoyaltySystemOption {
  const code = rowCode(row)
  const active = valueBoolean(row.active, true)
  return {
    ...row,
    id: rowId(row, code),
    code,
    name: firstString(row.name, code),
    levelType: valueString(row.levelType),
    variantCode: valueString(row.variantCode),
    variantName: valueString(row.variantName),
    active,
    testOnly: valueBoolean(row.testOnly, false),
    isAvailable: valueBoolean(row.isAvailable, active),
  }
}

/** Project account XP-balance SQL rows into code-keyed XP picker options. */
function xpBalanceRowToOption(row: FeatureRow): XpVariantOption {
  const code = firstString(row.variantCode, row.code, row.id)
  return {
    ...row,
    id: firstString(row.variantId, row.id, code),
    code,
    name: firstString(row.variantName, row.name, code),
    displayName: firstString(row.displayName, row.display_name),
    abbreviation: valueString(row.abbreviation),
    iconUrlSm: nullableString(row.iconUrlSm),
    iconUrlLg: nullableString(row.iconUrlLg),
    xpExpirationDays: nullableNumber(row.xpExpirationDays),
    active: valueBoolean(row.active, true),
    isAvailable: valueBoolean(row.isAvailable, true),
  }
}

/** Return the generic picker key from a typed option. */
function optionCode(option: { code: string }): string {
  return option.code
}

/** Return a row's stable picker code, falling back to variant code or id. */
function rowCode(row: FeatureRow): string {
  return firstString(row.code, row.variantCode, row.id)
}

/** Return a row's stable display id, falling back to picker code. */
function rowId(row: FeatureRow, fallback: string): string {
  return firstString(row.id, fallback)
}

/** Return the first non-empty string representation from a value list. */
export function firstString(...values: readonly unknown[]): string {
  for (const value of values) {
    const stringValue = valueString(value)
    if (stringValue.length > 0) return stringValue
  }
  return ''
}

/** Convert finite string or number values to picker display text. */
function valueString(value: unknown): string {
  return readStringOrNumber(value)
}

/** Convert empty string values to null for optional picker fields. */
export function nullableString(value: unknown): string | null {
  const text = valueString(value)
  return text.length > 0 ? text : null
}

/** Convert finite numeric values to numbers for optional picker fields. */
function nullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return null
}

/** Read boolean row flags while preserving a caller-provided fallback. */
export function valueBoolean(value: unknown, fallback: boolean): boolean {
  return readBoolean(value, fallback)
}

/** Cast object-shaped picker cache values back to feature rows. */
function featureRow(value: unknown): FeatureRow | undefined {
  return isRecord(value) ? value : undefined
}

/** Narrow picker caches from raw row arrays to map-backed selected caches. */
function isFeatureRowMap(
  source: readonly FeatureRow[] | ReadonlyMap<string, unknown>,
): source is ReadonlyMap<string, unknown> {
  return 'get' in source
}
