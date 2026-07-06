import { AVATAR_FRAME_REWARD_IDS, COLLECTIBLE_PACK_TYPES, type GeneratedReward } from '@/app/simulator-shared'

import { isNonNegativeFiniteNumber, isRecord, optionalNonBlankString } from './scenarioSnapshotGuards'

const GENERATED_REWARD_TYPE_VALUES = new Set<GeneratedReward['type']>([
  'GC',
  'SC',
  'FREE_SPINS',
  'COLLECTIBLE_PACK',
  'AVATAR_FRAME',
  'AVATAR',
])
const PACK_TYPE_VALUES = new Set<string>(COLLECTIBLE_PACK_TYPES)
const AVATAR_FRAME_VALUES = new Set<string>(AVATAR_FRAME_REWARD_IDS)

function parseGeneratedRewardType(value: unknown): GeneratedReward['type'] | null {
  return typeof value === 'string' && GENERATED_REWARD_TYPE_VALUES.has(value as GeneratedReward['type'])
    ? (value as GeneratedReward['type'])
    : null
}

function parsePackType(value: unknown): GeneratedReward['packType'] | undefined {
  return typeof value === 'string' && PACK_TYPE_VALUES.has(value) ? (value as GeneratedReward['packType']) : undefined
}

function parseFrameId(value: unknown): GeneratedReward['frameId'] | undefined {
  return typeof value === 'string' && AVATAR_FRAME_VALUES.has(value) ? (value as GeneratedReward['frameId']) : undefined
}

/** Coerce a snapshot reward shared by chain-offer and questline simulators. */
export function parseGeneratedReward(value: unknown): GeneratedReward | null {
  if (!isRecord(value)) return null
  const type = parseGeneratedRewardType(value.type)
  if (type === null || !isNonNegativeFiniteNumber(value.amount)) return null
  const avatarId = optionalNonBlankString(value.avatarId)
  const frameId = parseFrameId(value.frameId)
  const packType = parsePackType(value.packType)

  return {
    amount: value.amount,
    ...(avatarId === undefined ? {} : { avatarId }),
    ...(frameId === undefined ? {} : { frameId }),
    ...(packType === undefined ? {} : { packType }),
    type,
  }
}
