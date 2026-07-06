import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatAvatarFrameRewardLabel } from '@/app/rewards/cosmeticRewards'
import { DEFAULT_BRAND_ID, type BrandId } from '@/app/brands'
import type { BonusReward, Quest, QuestLineDialogProps, QuestStatus, Reward, RewardType } from '@/app/types/questline'
import { resolveDialogRewardIcon } from '@/app/utils/dialog-assets/megabonanzaDialogAssets'
import { getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'

interface RawReward {
  type?: string
  amount?: number
  name?: string
  [key: string]: unknown
}

interface RawQuest {
  rewards?: RawReward[]
  [key: string]: unknown
}

interface RawBonusReward {
  rewards?: RawReward[]
  claimed?: boolean
  progressRequired?: number
  [key: string]: unknown
}

interface RawQuestLineData {
  questlineCode?: string
  title?: string
  description?: string
  expiresAt?: string
  termsUrl?: string
  quests?: RawQuest[]
  bonusReward?: RawBonusReward
  [key: string]: unknown
}

// Map reward types to icon URLs (served from public folder)
const REWARD_ICON_MAP: Record<RewardType, string> = {
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  BADGE: '/assets/images/rewards/badge.webp',
  RANDOM: '/assets/images/rewards/random.webp',
  COLLECTIBLE_PACK: '/assets/images/cards/packs/card-pack-basic.webp',
  AVATAR_FRAME: '/assets/images/rewards/badge.webp',
  AVATAR: getDefaultRewardAvatarSrc(),
}

const DEFAULT_QUESTLINE_EXPIRY_MS = 7 * 24 * 3600 * 1000

function getQuestlineRewardIconUrl(rewardType: RewardType, brandId: BrandId): string {
  return resolveDialogRewardIcon(brandId, rewardType, REWARD_ICON_MAP[rewardType])
}

/**
 * Resolves questline expiry from backend input or the demo default window.
 */
export function resolveQuestLineEndTime(expiresAt: string | undefined, nowMs = Date.now()): string {
  return expiresAt ?? new Date(nowMs + DEFAULT_QUESTLINE_EXPIRY_MS).toISOString()
}

/**
 * Transform raw questline data into component props format
 */
export function transformQuestLineData(
  rawData: Record<string, unknown>,
  nowMs = Date.now(),
  brandId: BrandId = DEFAULT_BRAND_ID,
): QuestLineDialogProps {
  const data = rawData as RawQuestLineData
  const { questlineCode, title, description, expiresAt, termsUrl, quests, bonusReward } = data

  // Transform quests and add icon URLs to rewards
  const transformedQuests: Quest[] = (quests ?? []).map((quest) => ({
    questCode: typeof quest.questCode === 'string' ? quest.questCode : '',
    title: typeof quest.title === 'string' ? quest.title : '',
    description: typeof quest.description === 'string' ? quest.description : '',
    status: (quest.status ?? 'locked') as QuestStatus,
    progress: typeof quest.progress === 'number' ? quest.progress : 0,
    ranking: typeof quest.ranking === 'number' ? quest.ranking : 0,
    rewards: (quest.rewards ?? []).map((reward) => ({
      type: (reward.type || 'GC') as RewardType,
      amount: reward.amount ?? 0,
      name: reward.name,
      frameId: typeof reward.frameId === 'string' ? reward.frameId : undefined,
      avatarId: typeof reward.avatarId === 'string' ? reward.avatarId : undefined,
      iconUrl: getQuestlineRewardIconUrl((reward.type || 'GC') as RewardType, brandId),
      freeAdornmentUrl:
        brandId !== 'megabonanza' && reward.type === 'FREE_SPINS'
          ? '/assets/images/rewards/free-label.webp'
          : undefined,
    })),
  }))

  // Transform bonus rewards
  const transformedBonusReward: BonusReward = bonusReward
    ? {
        claimed: Boolean(bonusReward.claimed),
        progressRequired: bonusReward.progressRequired ?? 0,
        rewards: (bonusReward.rewards ?? []).map((reward) => ({
          type: (reward.type ?? 'GC') as RewardType,
          amount: reward.amount ?? 0,
          name: reward.name,
          frameId: typeof reward.frameId === 'string' ? reward.frameId : undefined,
          avatarId: typeof reward.avatarId === 'string' ? reward.avatarId : undefined,
          iconUrl: getQuestlineRewardIconUrl((reward.type ?? 'GC') as RewardType, brandId),
          freeAdornmentUrl:
            brandId !== 'megabonanza' && reward.type === 'FREE_SPINS'
              ? '/assets/images/rewards/free-label.webp'
              : undefined,
        })),
      }
    : { rewards: [], claimed: false, progressRequired: 0 }

  return {
    isOpen: true,
    questlineCode: questlineCode ?? '',
    title: title ?? '',
    description: description ?? '',
    headerImageUrl: '/assets/images/questlines/header.webp',
    endTime: resolveQuestLineEndTime(expiresAt, nowMs),
    quests: transformedQuests,
    bonusReward: transformedBonusReward,
    termsUrl: termsUrl ?? '#terms',
    onClose: () => {},
  }
}

/**
 * Format reward amount for display
 */
export function formatRewardAmount(reward: Reward): string {
  switch (reward.type) {
    case 'GC':
      return reward.amount >= 1000 ? `${(reward.amount / 1000).toFixed(0)}K` : reward.amount.toString()
    case 'SC':
      return reward.amount.toString()
    case 'FREE_SPINS':
      return reward.amount.toString()
    case 'BADGE':
      return reward.name || 'Badge'
    case 'RANDOM':
      return reward.name || 'Mystery'
    case 'COLLECTIBLE_PACK':
      return ''
    case 'AVATAR_FRAME':
      return ''
    case 'AVATAR':
      return ''
    default:
      return reward.amount.toString()
  }
}

/**
 * Get reward display text
 */
export function getRewardText(reward: Reward): string {
  switch (reward.type) {
    case 'GC':
      return 'GC'
    case 'SC':
      return 'FREE SC'
    case 'FREE_SPINS':
      return reward.amount === 1 ? 'Free Spin' : 'Free Spins'
    case 'BADGE':
      return reward.name || 'Badge'
    case 'RANDOM':
      return reward.name || 'Mystery Reward'
    case 'COLLECTIBLE_PACK':
      return 'Card Pack'
    case 'AVATAR_FRAME':
      return formatAvatarFrameRewardLabel(reward.frameId)
    case 'AVATAR':
      return formatAvatarRewardLabel(reward.avatarId)
    default:
      return ''
  }
}
