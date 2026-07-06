const ONE_HOUR_MS = 3_600_000

const TAGS = ['welcome', 'daily', 'vip', 'holiday', 'archived', 'test', 'retention'] as const

/**
 * Builds the Retool tag dictionary fixture.
 */
export const toTagsDictionary = () => TAGS.map((name) => ({ name }))

/**
 * Converts hour-based mock durations to Retool millisecond durations.
 */
export const msFromHours = (hours: number | null | undefined): number => Math.round((hours ?? 24) * ONE_HOUR_MS)

/**
 * Finds a numeric fixture ID by code.
 */
export const idFromCode = (
  rows: readonly { id: number; code: string }[],
  code: string | null | undefined,
): number | null => rows.find((row) => row.code === code)?.id ?? null

/**
 * Builds the Retool code used by Chain Offer Figma theme rows.
 */
export const figmaThemeCode = (id: number): string => `figma-theme-${String(id)}`

/**
 * Maps placement codes to Retool placement type IDs.
 */
export const placementIdsFromCodes = (
  codes: readonly string[] | undefined,
  rows: readonly { id: number; code: string }[],
): number[] =>
  (codes ?? [])
    .map((code) => rows.find((row) => row.code === code.toLowerCase())?.id)
    .filter((id): id is number => typeof id === 'number')

const toRetoolString = (value: unknown, fallback: string): string => {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

const rewardFromDetail = (detail: Record<string, unknown>, rank: number): Record<string, unknown> => {
  const type = typeof detail.type === 'string' ? detail.type : 'no_win'
  const base = { type, rewardCode: null, name: null, rank }
  if (type === 'gc_coin') {
    return { ...base, gcAmount: toRetoolString(detail.gcAmount, '0') }
  }
  if (type === 'sc_coin') {
    return { ...base, scAmount: toRetoolString(detail.scAmount, '0') }
  }
  if (type === 'free_spin') {
    return {
      ...base,
      count: Number(detail.count ?? detail.freeSpinsAmount ?? 1),
      gameCode: toRetoolString(detail.gameCode ?? detail.freeSpinsGameId, ''),
      supplierCode: null,
      bonusCodePrefix: null,
      betValue: toRetoolString(detail.betValue ?? detail.freeSpinsValue, '0'),
      betLevel: null,
      fallbacks: [],
    }
  }
  if (type === 'xp_variant') {
    return {
      ...base,
      variantCode: toRetoolString(detail.variantCode, ''),
      xpAmount: toRetoolString(detail.xpAmount, '0'),
    }
  }
  if (type === 'purchase_offer') {
    return {
      ...base,
      offerCode: toRetoolString(detail.offerCode, ''),
      discount: detail.discountPercentage ?? null,
    }
  }
  if (type === 'random_reward') {
    return {
      ...base,
      randomRewardTemplateCode: toRetoolString(detail.randomRewardCode, ''),
    }
  }
  if (type === 'cards') return { ...base, type: 'card' }
  if (type === 'external') {
    return { ...base, type: 'third_party', thirdPartyRewardCode: '' }
  }
  return { type: 'no_win', rewardCode: null, name: null, rank }
}

/**
 * Converts fixture reward detail rows into Retool draft reward payloads.
 */
export const rewardDetailsToDrafts = (rewardDetails: readonly unknown[] | undefined): Record<string, unknown>[] =>
  (rewardDetails ?? [])
    .filter((row): row is Record<string, unknown> => typeof row === 'object' && row !== null)
    .map((row, index) => rewardFromDetail(row, index + 1))
