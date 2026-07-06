import { formatCompact } from '@/app/utils/formatUtils'

export type DailyRewardStatus = 'claimed' | 'active' | 'locked' | 'timer'

export interface DailyReward {
  day: number
  type: 'GC' | 'SC' | 'FS' | 'XP'
  amount: number
  claimed: boolean
  isToday: boolean
  isLocked: boolean
  status?: DailyRewardStatus
  scAmount?: number
}

export interface DailyRewardLayout {
  finalReward: DailyReward | null
  regularRewards: DailyReward[]
  rewardRows: DailyReward[][]
}

const REWARD_ICON_SRC: Record<DailyReward['type'], string> = {
  FS: '/assets/images/rewards/free-spins.webp',
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  XP: '/assets/images/rewards/xp.webp',
}

const REWARD_AMOUNT_CLASS: Record<DailyReward['type'], string> = {
  FS: 'text-[var(--color-cyan-400)]',
  GC: 'text-[var(--color-gold)]',
  SC: 'text-[var(--color-primary-green)]',
  XP: 'text-[var(--color-cyan-400)]',
}

/**
 * Returns progress fill percentage for the configured daily reward journey.
 */
export function getDailyBonusProgressPercent(currentStreak: number, totalDays: number): number {
  if (totalDays <= 0) return 0
  return Math.min(Math.max((currentStreak / totalDays) * 100, 0), 100)
}

/**
 * Resolves the card state rendered for one daily reward.
 */
export function getDailyRewardStatus(reward: DailyReward, canClaim: boolean): DailyRewardStatus {
  if (reward.claimed) return 'claimed'
  if (reward.isToday && canClaim) return 'active'
  if (reward.isLocked) return 'locked'
  return 'timer'
}

/**
 * Returns the reward icon asset for a daily reward type.
 */
export function getDailyRewardIconSrc(type: DailyReward['type']): string {
  return REWARD_ICON_SRC[type]
}

/**
 * Formats the reward amount using currency-specific display rules.
 */
export function getDailyRewardAmountText(reward: DailyReward): string {
  if (reward.type === 'SC') return reward.amount.toFixed(2)
  if (reward.type === 'FS') return String(reward.amount)
  return formatCompact(reward.amount)
}

/**
 * Returns the amount color class for a card state and reward type.
 */
export function getDailyRewardAmountClass(type: DailyReward['type'], status: DailyRewardStatus): string {
  if (status === 'claimed') return 'text-[var(--color-text-muted)]'
  return REWARD_AMOUNT_CLASS[type]
}

/**
 * Returns whether the final reward card should render a secondary SC award.
 */
export function hasDailyRewardSecondarySc(reward: DailyReward): boolean {
  return Boolean(reward.scAmount) && (reward.scAmount ?? 0) > 0
}

/**
 * Splits daily rewards into three-card rows and a final full-width reward.
 */
export function getDailyRewardLayout(rewards: readonly DailyReward[]): DailyRewardLayout {
  const regularRewards = rewards.slice(0, -1)
  const finalReward = rewards.at(-1) ?? null
  const rewardRows: DailyReward[][] = []

  for (let i = 0; i < regularRewards.length; i += 3) {
    rewardRows.push(regularRewards.slice(i, i + 3))
  }

  return { finalReward, regularRewards, rewardRows }
}

/**
 * Returns whether the dialog should show the active collection hint.
 */
export function hasClaimableDailyReward(rewards: readonly DailyReward[], canClaim: boolean): boolean {
  return rewards.some((reward) => reward.isToday && !reward.claimed && canClaim)
}

/**
 * Returns the brand domain used for legal links, falling back to PlayFame.
 */
export function getDailyBonusBrandDomain(domain: string | undefined): string {
  return domain ?? 'playfame.com'
}
