import { FREE_REWARD_FEATURE_KEYS, type FreeRewardFeatureKey } from '@/app/config/freeRewardView'
import { useFreeRewardPreviewStore } from '@/app/stores/features/useFreeRewardPreviewStore'
import type { Prize } from '@/app/types/random-reward'
import type { FreeRewardPreviewSnapshot } from '@/demo-ui/types/scenario'

import { isNonBlankString, isNonNegativeFiniteNumber, isRecord } from './scenarioSnapshotGuards'

const DEFAULT_ENABLED_TYPES: FreeRewardFeatureKey[] = ['gc']
const FREE_REWARD_FEATURE_KEY_SET = new Set<string>(FREE_REWARD_FEATURE_KEYS)

function isFreeRewardFeatureKey(value: unknown): value is FreeRewardFeatureKey {
  return typeof value === 'string' && FREE_REWARD_FEATURE_KEY_SET.has(value)
}

function normalizeEnabledTypes(types: unknown): FreeRewardFeatureKey[] {
  if (!Array.isArray(types)) return [...DEFAULT_ENABLED_TYPES]

  const selectedTypes = new Set(types.filter(isFreeRewardFeatureKey))
  const normalizedTypes = FREE_REWARD_FEATURE_KEYS.filter((key) => selectedTypes.has(key))
  return normalizedTypes.length > 0 ? normalizedTypes : [...DEFAULT_ENABLED_TYPES]
}

function addNumberField(
  target: NonNullable<Prize['data']>,
  source: Record<string, unknown>,
  key: keyof NonNullable<Prize['data']>,
): void {
  const value = source[key]
  if (isNonNegativeFiniteNumber(value)) {
    Object.assign(target, { [key]: value })
  }
}

function addStringField(
  target: NonNullable<Prize['data']>,
  source: Record<string, unknown>,
  key: keyof NonNullable<Prize['data']>,
): void {
  const value = source[key]
  if (isNonBlankString(value)) {
    Object.assign(target, { [key]: value })
  }
}

function normalizeFreeSpinsPrizeInfo(data: Record<string, unknown>): Prize['data'] {
  const info = data.freeSpinsPrizeInfo
  if (!isRecord(info)) return undefined
  if (!isNonBlankString(info.bonusCode) || !isNonBlankString(info.productCode)) return undefined
  if (!isNonNegativeFiniteNumber(info.count)) return undefined

  return {
    freeSpinsPrizeInfo: {
      bonusCode: info.bonusCode,
      productCode: info.productCode,
      ...(isNonBlankString(info.provider) ? { provider: info.provider } : {}),
      count: info.count,
    },
  }
}

function normalizePrizeData(data: unknown): Prize['data'] {
  if (!isRecord(data)) return undefined

  const normalized: NonNullable<Prize['data']> = {}
  addNumberField(normalized, data, 'gcAmount')
  addNumberField(normalized, data, 'scAmount')
  addNumberField(normalized, data, 'xpAmount')
  addStringField(normalized, data, 'variantCode')
  addStringField(normalized, data, 'variantName')
  addStringField(normalized, data, 'iconUrlLg')
  addStringField(normalized, data, 'iconUrlSm')
  addStringField(normalized, data, 'collectiblePackType')
  addStringField(normalized, data, 'avatarId')
  const freeSpinsPrizeInfo = normalizeFreeSpinsPrizeInfo(data)
  if (freeSpinsPrizeInfo !== undefined) {
    Object.assign(normalized, freeSpinsPrizeInfo)
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined
}

function normalizePrize(value: unknown, enabledTypes: ReadonlySet<FreeRewardFeatureKey>): Prize | null {
  if (!isRecord(value)) return null
  if (!isNonBlankString(value.code) || !isFreeRewardFeatureKey(value.featureKey)) return null
  if (!enabledTypes.has(value.featureKey)) return null

  const data = normalizePrizeData(value.data)
  return {
    code: value.code,
    featureKey: value.featureKey,
    ...(data === undefined ? {} : { data }),
  }
}

function normalizePrizes(prizes: unknown, enabledTypes: readonly FreeRewardFeatureKey[]): Prize[] {
  if (!Array.isArray(prizes)) return []

  const enabledTypeSet = new Set(enabledTypes)
  return prizes.flatMap((prize) => {
    const normalizedPrize = normalizePrize(prize, enabledTypeSet)
    return normalizedPrize === null ? [] : [normalizedPrize]
  })
}

/** Extracts the current Reward View preview state for reusable scenario setups. */
export function extractFreeRewardPreviewSnapshot(): FreeRewardPreviewSnapshot {
  const state = useFreeRewardPreviewStore.getState()

  return {
    enabledTypes: [...state.enabledTypes],
    isOpen: state.isOpen,
    prizes: structuredClone(state.prizes),
  }
}

/** Normalizes imported or legacy Reward View preview state. */
export function normalizeFreeRewardPreviewSnapshot(snapshot: unknown): FreeRewardPreviewSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) {
    return {
      enabledTypes: [...DEFAULT_ENABLED_TYPES],
      isOpen: false,
      prizes: [],
    }
  }

  const enabledTypes = normalizeEnabledTypes(snapshot.enabledTypes)
  return {
    enabledTypes,
    isOpen: snapshot.isOpen === true,
    prizes: normalizePrizes(snapshot.prizes, enabledTypes),
  }
}

/** Restores Reward View preview state into the app store. */
export function restoreFreeRewardPreviewSnapshot(snapshot: FreeRewardPreviewSnapshot): void {
  useFreeRewardPreviewStore.setState((state) => ({
    enabledTypes: [...snapshot.enabledTypes],
    isOpen: snapshot.isOpen,
    prizes: structuredClone(snapshot.prizes),
    replayKey: snapshot.isOpen ? state.replayKey + 1 : state.replayKey,
  }))
}

/** Returns true when an imported Reward View preview snapshot is well-formed. */
export function isValidFreeRewardPreviewSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (typeof snapshot.isOpen !== 'boolean') return false
  if (!Array.isArray(snapshot.enabledTypes) || snapshot.enabledTypes.length === 0) return false
  if (!snapshot.enabledTypes.every(isFreeRewardFeatureKey)) return false
  if (!Array.isArray(snapshot.prizes)) return false

  const enabledTypes = new Set(snapshot.enabledTypes)
  return snapshot.prizes.every((prize) => normalizePrize(prize, enabledTypes) !== null)
}
