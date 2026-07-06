import { describe, expect, it } from 'vitest'
import { MOCK_DEPOSIT_BONUSES } from '@/backoffice/data'
import type { DepositBonusReward } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_DEPOSIT_BONUS_FILTERS,
  filterDepositBonuses,
  formatDepositBonusPercent,
  formatDepositBonusRange,
  getDepositBonusCoinRewards,
  getDepositBonusRows,
  getDepositBonusSummary,
  getDepositBonusTypeBadge,
} from '@/backoffice/components/pages/payment/view-models/depositBonusViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseBonus = first(MOCK_DEPOSIT_BONUSES, 'depositBonus')

const makeBonus = (overrides: Partial<DepositBonusReward>): DepositBonusReward => ({
  ...baseBonus,
  id: overrides.id ?? baseBonus.id,
  name: overrides.name ?? baseBonus.name,
  description: overrides.description ?? baseBonus.description,
  bonusPercent: 'bonusPercent' in overrides ? (overrides.bonusPercent ?? null) : baseBonus.bonusPercent,
  minDeposit: 'minDeposit' in overrides ? (overrides.minDeposit ?? null) : baseBonus.minDeposit,
  maxDeposit: 'maxDeposit' in overrides ? (overrides.maxDeposit ?? null) : baseBonus.maxDeposit,
  gcAmount: 'gcAmount' in overrides ? (overrides.gcAmount ?? null) : baseBonus.gcAmount,
  scAmount: 'scAmount' in overrides ? (overrides.scAmount ?? null) : baseBonus.scAmount,
  active: overrides.active ?? baseBonus.active,
})

describe('depositBonusViewModel', () => {
  it('filters deposit bonuses by active state and trimmed search', () => {
    const bonuses = [
      makeBonus({ id: 1, name: 'Starter Match', description: 'First purchase', active: true }),
      makeBonus({ id: 2, name: 'Dormant Boost', description: 'Reactivation', active: false }),
    ]

    expect(
      filterDepositBonuses(bonuses, { ...DEFAULT_DEPOSIT_BONUS_FILTERS, active: 'true', search: ' starter ' }).map(
        (bonus) => bonus.id,
      ),
    ).toEqual([1])
    expect(
      filterDepositBonuses(bonuses, { ...DEFAULT_DEPOSIT_BONUS_FILTERS, active: 'false', search: 'react' }).map(
        (bonus) => bonus.id,
      ),
    ).toEqual([2])
  })

  it('summarizes total, active, inactive, and average positive bonus percent', () => {
    const bonuses = [
      makeBonus({ id: 1, bonusPercent: 10, active: true }),
      makeBonus({ id: 2, bonusPercent: 30, active: true }),
      makeBonus({ id: 3, bonusPercent: null, active: false }),
      makeBonus({ id: 4, bonusPercent: 0, active: false }),
    ]

    expect(getDepositBonusSummary(bonuses)).toEqual({
      totalBonuses: 4,
      activeBonuses: 2,
      inactiveBonuses: 2,
      averageBonusPercent: 20,
    })
  })

  it('builds deposit bonus row display values', () => {
    const bonus = makeBonus({
      id: 10,
      minDeposit: 25,
      maxDeposit: null,
      bonusPercent: 20,
      gcAmount: 10000,
      scAmount: 5,
      active: false,
    })

    expect(formatDepositBonusRange(25, null)).toBe('Min: $25')
    expect(formatDepositBonusRange(null, null)).toBe('Any amount')
    expect(formatDepositBonusPercent(0)).toBe('-')
    expect(getDepositBonusTypeBadge('cashback')).toEqual({ variant: 'warning', label: 'Cashback' })
    expect(getDepositBonusCoinRewards(bonus)).toEqual([
      { tone: 'gc', label: '10,000 GC' },
      { tone: 'sc', label: '5 SC' },
    ])
    expect(getDepositBonusRows([bonus])[0]).toMatchObject({
      id: '10',
      depositRange: 'Min: $25',
      bonusPercent: '20%',
      active: { variant: 'secondary', label: 'Inactive' },
    })
  })
})
