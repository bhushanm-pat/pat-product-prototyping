import { useCardPackStore, type PackType } from '@/app/stores/cards/useCardPackStore'
import { getDefaultPackType, isPackType } from '@/shared/gamification/cardCollections'

export type CollectiblePackRewardLike = {
  type: string
  packType?: string
}

export type CollectiblePackRewardDelivery = 'inventory' | 'open'

export interface RouteCollectiblePackRewardsOptions {
  delivery?: CollectiblePackRewardDelivery
}

/**
 * Normalizes generated reward pack ids into the card-pack store contract.
 */
export function normalizeCollectiblePackType(packType: string | undefined): PackType {
  return isPackType(packType) ? packType : getDefaultPackType()
}

/**
 * Routes generated collectible-pack rewards into the shared card-pack store.
 *
 * `inventory` queues packs quietly. `open` preserves claim flows that immediately
 * show the pack-ready dialog.
 */
export function routeCollectiblePackRewards(
  rewards: ReadonlyArray<CollectiblePackRewardLike>,
  options: RouteCollectiblePackRewardsOptions = {},
): number {
  const delivery = options.delivery ?? 'inventory'
  const packRewards = rewards.filter((reward) => reward.type === 'COLLECTIBLE_PACK')
  if (packRewards.length === 0) return 0

  const { addPack, addAndOpenPack } = useCardPackStore.getState()
  const routePack = delivery === 'open' ? addAndOpenPack : addPack

  for (const reward of packRewards) {
    routePack(normalizeCollectiblePackType(reward.packType))
  }

  return packRewards.length
}
