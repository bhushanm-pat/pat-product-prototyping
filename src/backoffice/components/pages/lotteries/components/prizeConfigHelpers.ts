import type { LotteryPrizeBucket, RewardConfig, RewardType } from '@/backoffice/data/games/lotteryTypes'

export interface PrizeBucketSummary {
  positionRange: string
  totalPositions: number
  selectedRewards: number
}

/**
 * Builds the editable default payload for a selected prize reward type.
 */
export const getDefaultPrizeReward = (type: RewardType): RewardConfig => {
  switch (type) {
    case 'gc_coin':
      return { type: 'gc_coin', amount: 1000 }
    case 'sc_coin':
      return { type: 'sc_coin', amount: 10 }
    case 'free_spin':
      return { type: 'free_spin', gameCode: '', bonusCodePrefix: '', count: 10, betValue: 0.1 }
    case 'xp_variant':
      return { type: 'xp_variant', variantCode: '', xpAmount: 100 }
    case 'random_reward':
      return { type: 'random_reward', templateCode: '' }
    case 'lottery_ticket':
      return { type: 'lottery_ticket', lotteryCode: '', regularTickets: 10 }
    case 'purchase_offer':
      return { type: 'purchase_offer', offerCode: '', discountPercentage: 50 }
  }
}

/**
 * Returns whether a reward type is currently selected.
 */
export const hasPrizeReward = (rewards: readonly RewardConfig[], type: RewardType): boolean =>
  rewards.some((reward) => reward.type === type)

/**
 * Finds the selected reward payload for a reward type.
 */
export const getPrizeReward = (rewards: readonly RewardConfig[], type: RewardType): RewardConfig | undefined =>
  rewards.find((reward) => reward.type === type)

/**
 * Applies popup reward-type toggle rules, including purchase-offer exclusivity.
 */
export const togglePrizeReward = (rewards: readonly RewardConfig[], type: RewardType): RewardConfig[] => {
  if (hasPrizeReward(rewards, type)) {
    return rewards.filter((reward) => reward.type !== type)
  }

  if (type === 'purchase_offer') {
    return [getDefaultPrizeReward('purchase_offer')]
  }

  if (hasPrizeReward(rewards, 'purchase_offer')) {
    return [getDefaultPrizeReward(type)]
  }

  return [...rewards, getDefaultPrizeReward(type)]
}

/**
 * Applies an editable field update to the matching reward payload.
 */
export const updatePrizeRewardField = (
  rewards: readonly RewardConfig[],
  type: RewardType,
  field: string,
  value: unknown,
): RewardConfig[] => rewards.map((reward) => (reward.type === type ? { ...reward, [field]: value } : reward))

/**
 * Builds display values for the prize configuration popup bucket header.
 */
export const getPrizeBucketSummary = (bucket: LotteryPrizeBucket, selectedRewards: number): PrizeBucketSummary => ({
  positionRange: `#${String(bucket.positionFrom)} - #${String(bucket.positionTo)}`,
  totalPositions: bucket.positionTo - bucket.positionFrom + 1,
  selectedRewards,
})
