import { ACHIEVEMENT_CONFIGS, type AchievementReward } from '@/shared/gamification/achievements'
import { APP_AUDIO_EVENT_CONFIGS } from '@/shared/gamification/audioEvents'
import { PROFILE_IDENTITY_CONFIGS } from '@/shared/gamification/profileIdentity'

import type { GamificationConfigRow } from './gamificationSuiteTypes'

function rewardOutput(reward: AchievementReward): string {
  if (reward.type === 'card_pack' && reward.packType) return `${reward.label} (${reward.packType})`
  if (reward.type === 'avatar_frame' && reward.frameId) return `${reward.label} (${reward.frameId})`
  if (reward.type === 'avatar' && reward.avatarId) return `${reward.label} (${reward.avatarId})`
  return reward.label
}

function rewardCode(reward: AchievementReward): string {
  if (reward.type === 'card_pack') return reward.packType ?? ''
  if (reward.type === 'avatar_frame') return reward.frameId ?? ''
  if (reward.type === 'avatar') return reward.avatarId ?? ''
  return ''
}

function tierSummary(definition: (typeof ACHIEVEMENT_CONFIGS)[number]): string {
  return definition.tiers
    ? definition.tiers.map((tier) => `${tier.label}: ${String(tier.target)}`).join('; ')
    : `Target: ${String(definition.target)}`
}

export const gamificationAchievementRows: GamificationConfigRow[] = ACHIEVEMENT_CONFIGS.map((definition) => ({
  id: definition.id,
  name: definition.title,
  system: 'Achievements',
  status: 'active',
  owner: definition.family,
  triggerSource: definition.rule,
  rewardOrOutput: rewardOutput(definition.reward),
  rule: tierSummary(definition),
  description: definition.description,
  achievementFamily: definition.family,
  achievementTone: definition.tone,
  achievementVisualStyle: definition.visualStyle,
  progressKind: definition.progressKind,
  target: definition.target,
  ruleKey: definition.ruleKey,
  tierSummary: tierSummary(definition),
  rewardType: definition.reward.type,
  rewardCode: rewardCode(definition.reward),
}))

export const gamificationIdentityRows: GamificationConfigRow[] = [
  {
    id: 'identity.profile-defaults',
    name: 'Profile identity defaults',
    system: 'Profile Identity',
    status: PROFILE_IDENTITY_CONFIGS.some((config) => config.status === 'active') ? 'active' : 'draft',
    owner: 'Player profile',
    triggerSource: 'Brand instance profile settings',
    rewardOrOutput: 'Nickname, avatar pool, frame unlocks',
    rule: 'Uses this brand instance defaults. No cross-brand targeting.',
    description: 'Controls default nickname, avatar pool, and unlock sources for this brand profile card.',
  },
]

export const gamificationAudioRows: GamificationConfigRow[] = APP_AUDIO_EVENT_CONFIGS.map((config) => ({
  id: config.event,
  name: config.label,
  system: 'Audio',
  status: config.status === 'needs_sfx' ? 'needs_asset' : config.status === 'active' ? 'active' : 'draft',
  owner: config.owner,
  triggerSource: Array.isArray(config.src) ? config.src.join(', ') : config.src,
  rewardOrOutput: `Volume ${String(config.volume ?? 1)}`,
  rule: config.preload ? 'Preload enabled' : 'Lazy loaded',
  description: config.notes,
}))

export const gamificationCollectionRows: GamificationConfigRow[] = [
  {
    id: 'collections.profile-entry',
    name: 'Profile collection entry',
    system: 'Collections',
    status: 'active',
    owner: 'Profile identity card',
    triggerSource: '/albums with active brand query',
    rewardOrOutput: 'Active album progress and pack queue',
    rule: 'Shown on this brand instance profile page.',
    description: 'Adds a brand-styled entry point into existing albums without duplicating album ownership logic.',
  },
  {
    id: 'collections.pack-reward-route',
    name: 'Pack reward route',
    system: 'Collections',
    status: 'active',
    owner: 'Reward integrations',
    triggerSource: 'Random rewards, questlines, chain offers, achievements',
    rewardOrOutput: 'Card pack queue',
    rule: 'Rewards route through one helper into useCardPackStore, then draw into useAlbumStore.',
    description: 'Keeps reward wheels and event systems connected to the same collection economy.',
  },
  {
    id: 'collections.star-exchange',
    name: 'Star exchange',
    system: 'Collections',
    status: 'active',
    owner: 'Albums',
    triggerSource: 'Duplicate card recycling',
    rewardOrOutput: 'Stars, then purchasable card packs',
    rule: 'No SC grants. Stars are collection-only currency in this mock.',
    description: 'Lets operators tune a non-SC collection loop that feeds packs and set completion.',
  },
]

export const gamificationRowsByView = {
  GamificationAchievementsView: gamificationAchievementRows,
  GamificationIdentityView: gamificationIdentityRows,
  GamificationAudioView: gamificationAudioRows,
  GamificationCollectionsView: gamificationCollectionRows,
} as const
