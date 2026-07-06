import { useChainOfferRegistry, validateConfig } from '@/app/chainoffer-simulator'
import type {
  ActiveChainOffer,
  ActiveMapItem,
  ChainOfferConfig,
  ChainOfferType,
  ChainOfferVisualStyle,
  MapItemConfig,
  MapItemStatus,
  MapItemType,
  RewardConfig,
} from '@/app/chainoffer-simulator'
import type { GeneratedReward } from '@/app/simulator-shared'
import type { ChainOffersSnapshot } from '@/demo-ui/types/scenario'

import { parseGeneratedReward } from './scenarioGeneratedRewards'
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
} from './scenarioSnapshotGuards'

const CHAIN_OFFER_TYPE_VALUES = new Set<ChainOfferType>(['CHAIN_OFFER', 'MULTIOPTIONAL'])
const CHAIN_OFFER_VISUAL_STYLE_VALUES = new Set<ChainOfferVisualStyle>(['normal', 'figma', 'figma-dynamic'])
const MAP_ITEM_TYPE_VALUES = new Set<MapItemType>(['FREE', 'PURCHASE'])
const MAP_ITEM_STATUS_VALUES = new Set<MapItemStatus>(['LOCKED', 'UNLOCKED', 'CLAIMED'])

function parseChainOfferType(value: unknown): ChainOfferType | null {
  return oneOfString(value, CHAIN_OFFER_TYPE_VALUES)
}

function parseVisualStyle(value: unknown): ChainOfferVisualStyle | undefined {
  return oneOfString(value, CHAIN_OFFER_VISUAL_STYLE_VALUES) ?? undefined
}

function parseMapItemType(value: unknown): MapItemType | null {
  return oneOfString(value, MAP_ITEM_TYPE_VALUES)
}

function parseMapItemStatus(value: unknown): MapItemStatus | null {
  return oneOfString(value, MAP_ITEM_STATUS_VALUES)
}

function parseRewardConfig(value: unknown): RewardConfig | null {
  if (!isRecord(value)) return null
  if (typeof value.gc !== 'boolean') return null
  if (typeof value.sc !== 'boolean') return null
  if (typeof value.freeSpins !== 'boolean') return null
  if (typeof value.collectiblePack !== 'boolean') return null

  return {
    avatar: value.avatar === true,
    avatarFrame: value.avatarFrame === true,
    collectiblePack: value.collectiblePack,
    freeSpins: value.freeSpins,
    gc: value.gc,
    sc: value.sc,
  }
}

function parseMapItemConfig(value: unknown): MapItemConfig | null {
  if (!isRecord(value)) return null
  const type = parseMapItemType(value.type)
  const rewards = parseRewardConfig(value.rewards)
  if (type === null || rewards === null) return null

  return {
    ...(type === 'PURCHASE' && isPositiveFiniteNumber(value.price) ? { price: value.price } : {}),
    rewards,
    type,
  }
}

function parseChainOfferConfig(value: unknown): ChainOfferConfig | null {
  if (!isRecord(value)) return null
  const offerType = parseChainOfferType(value.offerType)
  if (offerType === null || !isPositiveFiniteNumber(value.durationMinutes) || !Array.isArray(value.items)) return null

  const items = value.items.map(parseMapItemConfig)
  if (items.some((item) => item === null)) return null
  const displayDescription = optionalNonBlankString(value.displayDescription)
  const displayName = optionalNonBlankString(value.displayName)
  const displayTagline = optionalNonBlankString(value.displayTagline)
  const visualStyle = parseVisualStyle(value.visualStyle)

  const config: ChainOfferConfig = {
    ...(displayDescription === undefined ? {} : { displayDescription }),
    ...(displayName === undefined ? {} : { displayName }),
    ...(displayTagline === undefined ? {} : { displayTagline }),
    ...(visualStyle === undefined ? {} : { visualStyle }),
    durationMinutes: value.durationMinutes,
    items: items as MapItemConfig[],
    offerType,
  }

  return validateConfig(config).success ? config : null
}

function parseActiveMapItem(value: unknown): ActiveMapItem | null {
  if (!isRecord(value)) return null
  const type = parseMapItemType(value.type)
  const status = parseMapItemStatus(value.status)
  if (type === null || status === null) return null
  if (!isNonBlankString(value.id) || !isNonBlankString(value.name) || !isPositiveFiniteNumber(value.position)) {
    return null
  }
  if (!isNonBlankString(value.backgroundImage) || !Array.isArray(value.rewards)) return null

  const rewards = value.rewards.map(parseGeneratedReward)
  if (rewards.some((reward) => reward === null)) return null

  return {
    backgroundImage: value.backgroundImage,
    id: value.id,
    name: value.name,
    position: value.position,
    ...(type === 'PURCHASE' && isPositiveFiniteNumber(value.price) ? { price: value.price } : {}),
    rewards: rewards as GeneratedReward[],
    status,
    type,
  }
}

function parseActiveChainOffer(value: unknown): ActiveChainOffer | null {
  if (!isRecord(value)) return null
  const config = parseChainOfferConfig(value.config)
  if (config === null || !isNonNegativeFiniteNumber(value.startedAt) || !isNonNegativeFiniteNumber(value.expiresAt)) {
    return null
  }
  if (typeof value.completed !== 'boolean' || !Array.isArray(value.items)) return null

  const items = value.items.map(parseActiveMapItem)
  if (items.some((item) => item === null) || items.length !== config.items.length) return null

  return {
    completed: value.completed,
    config,
    expiresAt: value.expiresAt,
    items: items as ActiveMapItem[],
    startedAt: value.startedAt,
  }
}

function parseOfferEntry(entry: unknown): [string, ActiveChainOffer] | null {
  if (!Array.isArray(entry) || entry.length !== 2 || !isNonBlankString(entry[0])) return null
  const offer = parseActiveChainOffer(entry[1])
  return offer === null ? null : [entry[0], offer]
}

function normalizeOfferEntries(value: unknown): Array<[string, ActiveChainOffer]> {
  return normalizeRegistryEntries(value, parseOfferEntry)
}

/** Extracts current Chain Offer simulator registry state for reusable scenario setups. */
export function extractChainOffersSnapshot(): ChainOffersSnapshot {
  const state = useChainOfferRegistry.getState()

  return {
    hasInitialized: state.hasInitialized,
    offers: cloneRegistryEntries(state.items),
    userClearedAll: state.userClearedAll,
  }
}

/** Normalizes imported or legacy Chain Offer simulator registry state. */
export function normalizeChainOffersSnapshot(snapshot: unknown): ChainOffersSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) {
    return {
      hasInitialized: false,
      offers: [],
      userClearedAll: false,
    }
  }

  return {
    hasInitialized: snapshot.hasInitialized === true,
    offers: normalizeOfferEntries(snapshot.offers),
    userClearedAll: snapshot.userClearedAll === true,
  }
}

/** Restores Chain Offer simulator registry state into the app store. */
export function restoreChainOffersSnapshot(snapshot: ChainOffersSnapshot): void {
  ;(
    useChainOfferRegistry.setState as (partial: {
      hasInitialized: boolean
      items: Map<string, ActiveChainOffer>
      userClearedAll: boolean
    }) => void
  )({
    hasInitialized: snapshot.hasInitialized,
    items: registryEntriesToMap(snapshot.offers),
    userClearedAll: snapshot.userClearedAll,
  })
}

/** Returns true when an imported Chain Offer simulator snapshot is well-formed. */
export function isValidChainOffersSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (typeof snapshot.hasInitialized !== 'boolean' || typeof snapshot.userClearedAll !== 'boolean') return false
  return hasOnlyValidRegistryEntries(snapshot.offers, parseOfferEntry)
}
