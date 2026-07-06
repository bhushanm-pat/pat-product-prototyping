import { useRandomRewardRegistry, validateConfig } from '@/app/randomreward-simulator'
import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import { AVATAR_FRAME_REWARD_IDS } from '@/app/simulator-shared/types'
import type {
  ActiveRandomReward,
  GeneratedPrize,
  PrizeConfig,
  PrizeType,
  RandomRewardConfig,
  RandomRewardStatus,
  RandomRewardTheme,
} from '@/app/randomreward-simulator'
import type { RandomRewardsSnapshot } from '@/demo-ui/types/scenario'

import {
  cloneRegistryEntries,
  hasOnlyValidRegistryEntries,
  normalizeRegistryEntries,
  registryEntriesToMap,
} from './scenarioRegistrySnapshot'
import {
  isNonBlankString,
  isNonNegativeFiniteNumber,
  isPositiveFiniteNumber,
  isRecord,
  oneOfString,
  optionalNonBlankString,
  optionalPositiveFiniteNumber,
} from './scenarioSnapshotGuards'

const THEME_VALUES = new Set<RandomRewardTheme>(['default', 'loyalty_wheel', 'playfame_birthday', 'figma_wheel'])
const STATUS_VALUES = new Set<RandomRewardStatus>(['available', 'claimed', 'expired'])
const FRAME_ID_VALUES = new Set<SeriesFrameId>(AVATAR_FRAME_REWARD_IDS)
const PRIZE_TYPE_VALUES = new Set<PrizeType>([
  'GC',
  'SC',
  'FREE_SPINS',
  'XP',
  'PURCHASE_OFFER',
  'NO_WIN',
  'COLLECTIBLE_PACK',
  'AVATAR_FRAME',
  'AVATAR',
])

function parseTheme(value: unknown): RandomRewardTheme | null {
  return oneOfString(value, THEME_VALUES)
}

function parseStatus(value: unknown): RandomRewardStatus | null {
  return oneOfString(value, STATUS_VALUES)
}

function parsePrizeType(value: unknown): PrizeType | null {
  return oneOfString(value, PRIZE_TYPE_VALUES)
}

function parseFrameId(value: unknown): SeriesFrameId | undefined {
  return oneOfString(value, FRAME_ID_VALUES) ?? undefined
}

function parsePrizeConfig(value: unknown): PrizeConfig | null {
  if (!isRecord(value)) return null
  const type = parsePrizeType(value.type)
  if (type === null) return null

  const amount = optionalPositiveFiniteNumber(value.amount)
  const discount = optionalPositiveFiniteNumber(value.discount)
  const freeSpinsCount = optionalPositiveFiniteNumber(value.freeSpinsCount)
  const avatarId = optionalNonBlankString(value.avatarId)
  const frameId = parseFrameId(value.frameId)
  const label = optionalNonBlankString(value.label)
  const packType = optionalNonBlankString(value.packType)
  const prize: PrizeConfig = { type }

  if (amount !== undefined) prize.amount = amount
  if (discount !== undefined) prize.discount = discount
  if (freeSpinsCount !== undefined) prize.freeSpinsCount = freeSpinsCount
  if (avatarId !== undefined) prize.avatarId = avatarId
  if (frameId !== undefined) prize.frameId = frameId
  if (label !== undefined) prize.label = label
  if (packType !== undefined) prize.packType = packType
  if (isNonNegativeFiniteNumber(value.weight)) prize.weight = value.weight

  return prize
}

function applyRandomRewardConfigOptionals(config: RandomRewardConfig, value: Record<string, unknown>): void {
  const description = optionalNonBlankString(value.description)
  const iconClosedUrl = optionalNonBlankString(value.iconClosedUrl)
  const iconOpenUrl = optionalNonBlankString(value.iconOpenUrl)
  const spinDurationMs = optionalPositiveFiniteNumber(value.spinDurationMs)
  const revealDelayMs = optionalPositiveFiniteNumber(value.revealDelayMs)

  if (description !== undefined) config.description = description
  if (iconClosedUrl !== undefined) config.iconClosedUrl = iconClosedUrl
  if (iconOpenUrl !== undefined) config.iconOpenUrl = iconOpenUrl
  if (typeof value.showSpinAnimation === 'boolean') config.showSpinAnimation = value.showSpinAnimation
  if (spinDurationMs !== undefined) config.spinDurationMs = spinDurationMs
  if (revealDelayMs !== undefined) config.revealDelayMs = revealDelayMs
}

function parseRandomRewardConfig(value: unknown): RandomRewardConfig | null {
  if (!isRecord(value)) return null
  const theme = parseTheme(value.theme)
  if (theme === null || !isNonBlankString(value.name) || !isPositiveFiniteNumber(value.durationMinutes)) return null
  if (!Array.isArray(value.prizes)) return null

  const prizes = value.prizes.map(parsePrizeConfig)
  if (prizes.some((prize) => prize === null)) return null
  const config: RandomRewardConfig = {
    theme,
    name: value.name,
    durationMinutes: value.durationMinutes,
    prizes: prizes.filter((prize): prize is PrizeConfig => prize !== null),
  }

  applyRandomRewardConfigOptionals(config, value)

  return validateConfig(config).success ? config : null
}

function parseGeneratedPrize(value: unknown): GeneratedPrize | null {
  if (!isRecord(value)) return null
  const type = parsePrizeType(value.type)
  if (type === null || !isNonBlankString(value.label)) return null

  const amount = optionalPositiveFiniteNumber(value.amount)
  const discount = optionalPositiveFiniteNumber(value.discount)
  const freeSpinsCount = optionalPositiveFiniteNumber(value.freeSpinsCount)
  const avatarId = optionalNonBlankString(value.avatarId)
  const frameId = parseFrameId(value.frameId)
  const iconUrl = optionalNonBlankString(value.iconUrl)
  const packType = optionalNonBlankString(value.packType)
  const prize: GeneratedPrize = { type, label: value.label }

  if (amount !== undefined) prize.amount = amount
  if (discount !== undefined) prize.discount = discount
  if (freeSpinsCount !== undefined) prize.freeSpinsCount = freeSpinsCount
  if (avatarId !== undefined) prize.avatarId = avatarId
  if (frameId !== undefined) prize.frameId = frameId
  if (iconUrl !== undefined) prize.iconUrl = iconUrl
  if (packType !== undefined) prize.packType = packType

  return prize
}

function parseWonPrize(value: unknown): GeneratedPrize | undefined {
  if (value === undefined) return undefined
  return parseGeneratedPrize(value) ?? undefined
}

function parseWonPrizeIndex(value: unknown, prizeCount: number): number | undefined {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value < prizeCount
    ? value
    : undefined
}

function parseActiveRandomReward(value: unknown): ActiveRandomReward | null {
  if (!isRecord(value)) return null
  const config = parseRandomRewardConfig(value.config)
  const status = parseStatus(value.status)
  if (config === null || status === null || !isNonBlankString(value.id)) return null
  if (!isNonNegativeFiniteNumber(value.createdAt) || !isNonNegativeFiniteNumber(value.expiresAt)) return null
  if (!Array.isArray(value.prizes)) return null

  const prizes = value.prizes.map(parseGeneratedPrize)
  if (prizes.some((prize) => prize === null)) return null
  const normalizedPrizes = prizes.filter((prize): prize is GeneratedPrize => prize !== null)
  const wonPrize = parseWonPrize(value.wonPrize)
  const wonPrizeIndex = parseWonPrizeIndex(value.wonPrizeIndex, normalizedPrizes.length)

  return {
    config,
    createdAt: value.createdAt,
    expiresAt: value.expiresAt,
    id: value.id,
    prizes: normalizedPrizes,
    status,
    ...(wonPrize === undefined ? {} : { wonPrize }),
    ...(wonPrizeIndex === undefined ? {} : { wonPrizeIndex }),
  }
}

function parseRewardEntry(entry: unknown): [string, ActiveRandomReward] | null {
  if (!Array.isArray(entry) || entry.length !== 2 || !isNonBlankString(entry[0])) return null
  const reward = parseActiveRandomReward(entry[1])
  return reward === null ? null : [entry[0], reward]
}

function normalizeRewardEntries(value: unknown): Array<[string, ActiveRandomReward]> {
  return normalizeRegistryEntries(value, parseRewardEntry)
}

function normalizeSelectedRewardId(value: unknown, rewards: Array<[string, ActiveRandomReward]>): string | null {
  if (!isNonBlankString(value)) return null
  return rewards.some(([id]) => id === value) ? value : null
}

/** Extracts current Random Reward simulator registry state for reusable scenario setups. */
export function extractRandomRewardsSnapshot(): RandomRewardsSnapshot {
  const state = useRandomRewardRegistry.getState()

  return {
    hasInitialized: state.hasInitialized,
    rewards: cloneRegistryEntries(state.items),
    selectedRewardId: state.selectedRewardId,
    userClearedAll: state.userClearedAll,
  }
}

/** Normalizes imported or legacy Random Reward simulator registry state. */
export function normalizeRandomRewardsSnapshot(snapshot: unknown): RandomRewardsSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) {
    return {
      hasInitialized: false,
      rewards: [],
      selectedRewardId: null,
      userClearedAll: false,
    }
  }

  const rewards = normalizeRewardEntries(snapshot.rewards)
  return {
    hasInitialized: snapshot.hasInitialized === true,
    rewards,
    selectedRewardId: normalizeSelectedRewardId(snapshot.selectedRewardId, rewards),
    userClearedAll: snapshot.userClearedAll === true,
  }
}

/** Restores Random Reward simulator registry state into the app store. */
export function restoreRandomRewardsSnapshot(snapshot: RandomRewardsSnapshot): void {
  ;(
    useRandomRewardRegistry.setState as (partial: {
      hasInitialized: boolean
      isClaimingInProgress: boolean
      items: Map<string, ActiveRandomReward>
      selectedRewardId: string | null
      userClearedAll: boolean
    }) => void
  )({
    hasInitialized: snapshot.hasInitialized,
    isClaimingInProgress: false,
    items: registryEntriesToMap(snapshot.rewards),
    selectedRewardId: snapshot.selectedRewardId,
    userClearedAll: snapshot.userClearedAll,
  })
}

/** Returns true when an imported Random Reward simulator snapshot is well-formed. */
export function isValidRandomRewardsSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (typeof snapshot.hasInitialized !== 'boolean' || typeof snapshot.userClearedAll !== 'boolean') return false
  if (!hasOnlyValidRegistryEntries(snapshot.rewards, parseRewardEntry)) return false

  const rewards = normalizeRewardEntries(snapshot.rewards)
  return normalizeSelectedRewardId(snapshot.selectedRewardId, rewards) === snapshot.selectedRewardId
}
