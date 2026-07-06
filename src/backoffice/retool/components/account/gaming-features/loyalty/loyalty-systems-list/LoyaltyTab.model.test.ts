import { describe, expect, it } from 'vitest'
import {
  buildLoyaltyGracePayload,
  buildLoyaltyStatusPayload,
  buildLoyaltyXpPayload,
  coerceLoyaltyStatus,
  coerceLoyaltyXpType,
  isPositiveLoyaltyXpAmount,
  normalizeLoyaltyRow,
  readLoyaltyRowActionCodes,
  readLoyaltyRowStatus,
} from './LoyaltyTab.model'

describe('LoyaltyTab model', () => {
  it('projects legacy assigned loyalty fields onto production table keys', () => {
    expect(
      normalizeLoyaltyRow({
        loyaltySystemId: 10,
        loyaltySystemName: 'Weekend VIP',
        currentState: 'silent',
        assignedAt: '2026-06-12T09:00:00.000Z',
        currentLevel: 3,
        variantName: 'SC XP',
        currentXp: 1200,
        lifetimeXpEarned: 2000,
        highestReachedLevel: 5,
      }),
    ).toMatchObject({
      loyalty_system_id: 10,
      loyalty_system_name: 'Weekend VIP',
      current_state: 'silent',
      assigned_at: '2026-06-12T09:00:00.000Z',
      current_level: 3,
      xp_variant_name: 'SC XP',
      current_xp: 1200,
      lifetime_xp_earned: 2000,
      highest_level: 5,
    })
  })

  it('reads loyalty row action codes and status from prod or legacy fields', () => {
    const row = {
      acc_loyalty_system_code: 'account-loyalty-1',
      loyalty_system_code: 'vip-system',
      current_state: 'SILENT',
    }

    expect(readLoyaltyRowActionCodes(row)).toEqual({
      accountLoyaltySystemCode: 'account-loyalty-1',
      loyaltySystemCode: 'vip-system',
    })
    expect(readLoyaltyRowStatus(row)).toBe('silent')
    expect(coerceLoyaltyStatus('unknown')).toBe('active')
  })

  it('builds prod loyalty status and grace payloads', () => {
    const row = {
      accountLoyaltySystemCode: 'account-loyalty-1',
      loyaltySystemCode: 'vip-system',
    }
    const graceDate = '2026-06-12T09:30'

    expect(buildLoyaltyStatusPayload({ accountId: 101, row, status: 'inactive' })).toEqual({
      status: 'INACTIVE',
      accountLoyaltySystemCode: 'account-loyalty-1',
      accountId: 101,
      loyaltySystemCode: 'vip-system',
    })
    expect(buildLoyaltyGracePayload({ accountId: 101, row, graceDate })).toEqual({
      newExpirationDate: new Date(graceDate).toISOString(),
      accountLoyaltySystemCode: 'account-loyalty-1',
      accountId: 101,
    })
  })

  it('builds prod loyalty XP payloads from form state', () => {
    expect(
      buildLoyaltyXpPayload({
        accountId: 101,
        variantCode: ' xp-weekend ',
        amount: '125',
        type: 'ADD',
        todayDate: '2026-06-12',
      }),
    ).toEqual({
      accountId: 101,
      variantCode: 'xp-weekend',
      amount: 125,
      type: 'ADD',
      date: '2026-06-12',
    })
    expect(
      buildLoyaltyXpPayload({
        accountId: 101,
        variantCode: 'xp-weekend',
        amount: '25',
        type: 'REMOVE',
        todayDate: '2026-06-12',
      }),
    ).toEqual({
      accountId: 101,
      variantCode: 'xp-weekend',
      amount: 25,
      type: 'REMOVE',
      date: null,
    })
    expect(
      buildLoyaltyXpPayload({
        accountId: 101,
        variantCode: 'xp-weekend',
        amount: '',
        type: 'ADD',
        todayDate: '2026-06-12',
      }),
    ).toBeNull()
    expect(
      buildLoyaltyXpPayload({
        accountId: 101,
        variantCode: '',
        amount: '25',
        type: 'ADD',
        todayDate: '2026-06-12',
      }),
    ).toBeNull()
    expect(isPositiveLoyaltyXpAmount('0')).toBe(false)
    expect(isPositiveLoyaltyXpAmount('5')).toBe(true)
    expect(coerceLoyaltyXpType('bad')).toBe('ADD')
  })
})
