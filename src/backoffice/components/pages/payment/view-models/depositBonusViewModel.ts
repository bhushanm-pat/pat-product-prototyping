import type { DepositBonusReward } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type DepositBonusBadgeVariant = BadgeVariant
export type DepositBonusCoinRewardTone = 'gc' | 'sc'

export interface DepositBonusFilters {
  active: string
  search: string
}

export interface DepositBonusSummary {
  totalBonuses: number
  activeBonuses: number
  inactiveBonuses: number
  averageBonusPercent: number
}

export type DepositBonusBadgeModel = BadgeModel

export interface DepositBonusCoinRewardModel {
  tone: DepositBonusCoinRewardTone
  label: string
}

export interface DepositBonusRow {
  id: string
  name: string
  description: string | null
  type: DepositBonusBadgeModel
  depositRange: string
  bonusPercent: string
  coinRewards: DepositBonusCoinRewardModel[]
  active: DepositBonusBadgeModel
}

export const DEFAULT_DEPOSIT_BONUS_FILTERS: DepositBonusFilters = {
  active: '',
  search: '',
}

const DEPOSIT_BONUS_TYPE_BADGES: Record<string, DepositBonusBadgeModel> = {
  bonus_deposit: { variant: 'info', label: 'Deposit Bonus' },
  match_bonus: { variant: 'success', label: 'Match Bonus' },
  cashback: { variant: 'warning', label: 'Cashback' },
}

/**
 * Applies deposit-bonus filters.
 */
export const filterDepositBonuses = (
  bonuses: readonly DepositBonusReward[],
  filters: DepositBonusFilters,
): DepositBonusReward[] => {
  const search = filters.search.trim().toLowerCase()

  return bonuses.filter((bonus) => {
    if (filters.active === 'true' && !bonus.active) return false
    if (filters.active === 'false' && bonus.active) return false
    if (search.length > 0 && !matchesBonusSearch(bonus, search)) return false

    return true
  })
}

/**
 * Computes deposit-bonus summary cards.
 */
export const getDepositBonusSummary = (bonuses: readonly DepositBonusReward[]): DepositBonusSummary => {
  const activeBonuses = bonuses.filter((bonus) => bonus.active).length
  const bonusPercents = bonuses
    .map((bonus) => bonus.bonusPercent)
    .filter((bonusPercent): bonusPercent is number => bonusPercent !== null && bonusPercent > 0)
  const averageBonusPercent =
    bonusPercents.length > 0
      ? bonusPercents.reduce((sum, bonusPercent) => sum + bonusPercent, 0) / bonusPercents.length
      : 0

  return {
    totalBonuses: bonuses.length,
    activeBonuses,
    inactiveBonuses: bonuses.length - activeBonuses,
    averageBonusPercent,
  }
}

const matchesBonusSearch = (bonus: DepositBonusReward, search: string): boolean =>
  bonus.name.toLowerCase().includes(search) || (bonus.description?.toLowerCase().includes(search) ?? false)

/**
 * Returns deposit-bonus type badge metadata.
 */
export const getDepositBonusTypeBadge = (type: string): DepositBonusBadgeModel =>
  DEPOSIT_BONUS_TYPE_BADGES[type] ?? { variant: 'secondary', label: type }

/**
 * Returns deposit-bonus active badge metadata.
 */
export const getDepositBonusActiveBadge = (active: boolean): DepositBonusBadgeModel =>
  active ? { variant: 'success', label: 'Active' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Formats deposit bonus min/max amount constraints.
 */
export const formatDepositBonusRange = (minDeposit: number | null, maxDeposit: number | null): string => {
  if (minDeposit !== null && maxDeposit !== null) return `$${String(minDeposit)} - $${String(maxDeposit)}`
  if (minDeposit !== null) return `Min: $${String(minDeposit)}`
  if (maxDeposit !== null) return `Max: $${String(maxDeposit)}`

  return 'Any amount'
}

/**
 * Formats deposit bonus percentage label.
 */
export const formatDepositBonusPercent = (bonusPercent: number | null): string =>
  bonusPercent != null && bonusPercent > 0 ? `${String(bonusPercent)}%` : '-'

/**
 * Builds display labels for GC/SC bonus coin rewards.
 */
export const getDepositBonusCoinRewards = (bonus: DepositBonusReward): DepositBonusCoinRewardModel[] => {
  const rewards: DepositBonusCoinRewardModel[] = []

  if (bonus.gcAmount !== null && bonus.gcAmount !== 0) {
    rewards.push({ tone: 'gc', label: `${bonus.gcAmount.toLocaleString()} GC` })
  }
  if (bonus.scAmount !== null && bonus.scAmount !== 0) {
    rewards.push({ tone: 'sc', label: `${String(bonus.scAmount)} SC` })
  }

  return rewards
}

/**
 * Builds display-ready deposit bonus table rows.
 */
export const getDepositBonusRows = (bonuses: readonly DepositBonusReward[]): DepositBonusRow[] =>
  bonuses.map((bonus) => ({
    id: bonus.id.toString(),
    name: bonus.name,
    description: bonus.description,
    type: getDepositBonusTypeBadge(bonus.type),
    depositRange: formatDepositBonusRange(bonus.minDeposit, bonus.maxDeposit),
    bonusPercent: formatDepositBonusPercent(bonus.bonusPercent),
    coinRewards: getDepositBonusCoinRewards(bonus),
    active: getDepositBonusActiveBadge(bonus.active),
  }))
