// Shared types across different feature areas

export type RewardType =
  'GC' | 'SC' | 'FS' | 'XP' | 'FREE_SPINS' | 'RANDOM' | 'BADGE' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'

export interface BaseReward {
  type: RewardType
  amount: number
  iconUrl?: string
  name?: string // for RANDOM rewards
  packCode?: string // for COLLECTIBLE_PACK rewards (production API field)
  packType?: string // for COLLECTIBLE_PACK rewards (simulator field)
  frameId?: string // for AVATAR_FRAME rewards
  avatarId?: string // for AVATAR rewards
}

// Chain offer specific reward (extends base)
export interface ChainOfferReward extends BaseReward {
  type: 'GC' | 'SC' | 'FS' | 'XP' | 'FREE_SPINS' | 'RANDOM' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'
}

// Questline specific reward (extends base with additional properties)
export interface QuestlineReward extends BaseReward {
  type: 'GC' | 'SC' | 'FREE_SPINS' | 'BADGE' | 'RANDOM' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'
  freeAdornmentUrl?: string
}

// Generic reward type that can be either
export type Reward = ChainOfferReward | QuestlineReward
