import type { GeneratedReward, RewardConfig, RngFunction } from './types'
import { AVATAR_FRAME_REWARD_IDS, COLLECTIBLE_PACK_TYPES } from './types'
import { getRewardAvatarOptions } from '@/shared/gamification/avatarCatalog'

function randomIntegerInRange(min: number, max: number, rng: RngFunction): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function randomItem<T>(items: readonly T[], rng: RngFunction): T | undefined {
  if (items.length === 0) return undefined

  return items[randomIntegerInRange(0, items.length - 1, rng)]
}

function getCollectiblePackReward(rng: RngFunction): GeneratedReward | undefined {
  const packType = randomItem(COLLECTIBLE_PACK_TYPES, rng)
  if (packType === undefined) return undefined

  return { type: 'COLLECTIBLE_PACK', amount: 1, packType }
}

function getAvatarFrameReward(rng: RngFunction): GeneratedReward | undefined {
  const frameId = randomItem(AVATAR_FRAME_REWARD_IDS, rng)
  if (frameId === undefined) return undefined

  return { type: 'AVATAR_FRAME', amount: 1, frameId }
}

function getAvatarReward(rng: RngFunction): GeneratedReward | undefined {
  const avatarOption = randomItem(getRewardAvatarOptions(), rng)
  if (avatarOption === undefined) return undefined

  return { type: 'AVATAR', amount: 1, avatarId: avatarOption.value }
}

function pushOptionalReward(rewards: GeneratedReward[], reward: GeneratedReward | undefined): void {
  if (reward !== undefined) {
    rewards.push(reward)
  }
}

/**
 * Appends generated item rewards enabled in a simulator reward config.
 *
 * Handles catalog-backed reward types shared by the chain-offer and questline simulators:
 * collectible packs, avatar frames, and avatars. Currency and free-spin amounts remain owned by each feature wrapper.
 *
 * @param rewards - Mutable reward list to append generated item rewards to.
 * @param config - Reward toggles that determine which item rewards are generated.
 * @param rng - Random number generator used for deterministic catalog selection.
 * @returns Nothing; `rewards` is mutated in place.
 *
 * @example
 * ```ts
 * const rewards: GeneratedReward[] = [{ type: 'GC', amount: 1000 }]
 * appendRandomItemRewards(rewards, { gc: true, sc: false, freeSpins: false, collectiblePack: true }, () => 0)
 * // rewards now also contains the first collectible pack reward.
 * ```
 */
export function appendRandomItemRewards(rewards: GeneratedReward[], config: RewardConfig, rng: RngFunction): void {
  if (config.collectiblePack) {
    pushOptionalReward(rewards, getCollectiblePackReward(rng))
  }

  if (config.avatarFrame === true) {
    pushOptionalReward(rewards, getAvatarFrameReward(rng))
  }

  if (config.avatar === true) {
    pushOptionalReward(rewards, getAvatarReward(rng))
  }
}
