import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import {
  validateRow,
  rowToReward,
  groupRowsIntoBuckets,
  parseCSVContent,
  TEMPLATE_CSV,
  type ParsedRow,
} from './csvParsingUtils'

function makeValidRow(overrides: Partial<ParsedRow> = {}): Partial<ParsedRow> {
  return {
    positionFrom: 1,
    positionTo: 3,
    displayName: 'Winner',
    rewardType: 'gc_coin',
    amount: 5000,
    ...overrides,
  }
}

describe('validateRow', () => {
  it('accepts a valid gc_coin row with no errors', () => {
    const row = validateRow(makeValidRow(), 1)
    expect(row.errors).toHaveLength(0)
  })

  it('rejects missing positionFrom', () => {
    const row = validateRow(makeValidRow({ positionFrom: 0 }), 1)
    expect(row.errors.some((e) => e.includes('positionFrom'))).toBe(true)
  })

  it('rejects positionFrom > positionTo', () => {
    const row = validateRow(makeValidRow({ positionFrom: 5, positionTo: 3 }), 1)
    expect(row.errors.some((e) => e.includes('positionFrom must be <= positionTo'))).toBe(true)
  })

  it('rejects empty displayName', () => {
    const row = validateRow(makeValidRow({ displayName: '' }), 1)
    expect(row.errors.some((e) => e.includes('displayName'))).toBe(true)
  })

  it('rejects invalid rewardType', () => {
    const row = validateRow(makeValidRow({ rewardType: 'invalid' as 'gc_coin' }), 1)
    expect(row.errors.some((e) => e.includes('Invalid rewardType'))).toBe(true)
  })

  it('rejects gc_coin without amount', () => {
    const row = validateRow(makeValidRow({ rewardType: 'gc_coin', amount: undefined }), 1)
    expect(row.errors.some((e) => e.includes('amount is required'))).toBe(true)
  })

  it('rejects free_spin without gameCode', () => {
    const row = validateRow(makeValidRow({ rewardType: 'free_spin', gameCode: '', count: 10, betValue: 0.5 }), 1)
    expect(row.errors.some((e) => e.includes('gameCode'))).toBe(true)
  })

  it('rejects free_spin without count', () => {
    const row = validateRow(makeValidRow({ rewardType: 'free_spin', gameCode: 'game-1', count: 0, betValue: 0.5 }), 1)
    expect(row.errors.some((e) => e.includes('count'))).toBe(true)
  })

  it('rejects purchase_offer without offerCode', () => {
    const row = validateRow(makeValidRow({ rewardType: 'purchase_offer', offerCode: '', discountPercentage: 50 }), 1)
    expect(row.errors.some((e) => e.includes('offerCode'))).toBe(true)
  })

  it('rejects purchase_offer with discount > 100', () => {
    const row = validateRow(
      makeValidRow({ rewardType: 'purchase_offer', offerCode: 'offer-1', discountPercentage: 150 }),
      1,
    )
    expect(row.errors.some((e) => e.includes('discountPercentage'))).toBe(true)
  })

  it('rejects xp_variant without variantCode', () => {
    const row = validateRow(makeValidRow({ rewardType: 'xp_variant', variantCode: '', xpAmount: 100 }), 1)
    expect(row.errors.some((e) => e.includes('variantCode'))).toBe(true)
  })

  it('rejects lottery_ticket without lotteryCode', () => {
    const row = validateRow(makeValidRow({ rewardType: 'lottery_ticket', lotteryCode: '', regularTickets: 5 }), 1)
    expect(row.errors.some((e) => e.includes('lotteryCode'))).toBe(true)
  })
})

describe('rowToReward', () => {
  it('converts gc_coin row to RewardConfig', () => {
    const row = validateRow(makeValidRow({ rewardType: 'gc_coin', amount: 50000 }), 1)
    const reward = rowToReward(row)
    expect(reward).toEqual({ type: 'gc_coin', amount: 50000 })
  })

  it('converts free_spin row to RewardConfig with all fields', () => {
    const row = validateRow(
      makeValidRow({
        rewardType: 'free_spin',
        gameCode: 'fortune-tiger',
        bonusCodePrefix: 'PRIZE_',
        count: 10,
        betValue: 0.5,
      }),
      1,
    )
    const reward = rowToReward(row)
    expect(reward).toEqual({
      type: 'free_spin',
      gameCode: 'fortune-tiger',
      bonusCodePrefix: 'PRIZE_',
      count: 10,
      betValue: 0.5,
    })
  })

  it('returns null for unknown reward type', () => {
    const row = validateRow(makeValidRow({ rewardType: 'unknown' as 'gc_coin' }), 1)
    expect(rowToReward(row)).toBeNull()
  })
})

describe('groupRowsIntoBuckets', () => {
  it('groups rows with same position range into one bucket', () => {
    const rows = [
      validateRow(
        makeValidRow({ positionFrom: 1, positionTo: 1, displayName: '1st', rewardType: 'gc_coin', amount: 50000 }),
        1,
      ),
      validateRow(
        makeValidRow({ positionFrom: 1, positionTo: 1, displayName: '1st', rewardType: 'sc_coin', amount: 500 }),
        2,
      ),
    ]
    const buckets = groupRowsIntoBuckets(rows)
    expect(buckets).toHaveLength(1)
    expect(nth(buckets, 0).rewards).toHaveLength(2)
  })

  it('sorts buckets by positionFrom', () => {
    const rows = [
      validateRow(makeValidRow({ positionFrom: 4, positionTo: 10 }), 1),
      validateRow(makeValidRow({ positionFrom: 1, positionTo: 3 }), 2),
    ]
    const buckets = groupRowsIntoBuckets(rows)
    expect(nth(buckets, 0).positionFrom).toBe(1)
    expect(nth(buckets, 1).positionFrom).toBe(4)
  })

  it('detects when first bucket does not start at position 1', () => {
    const rows = [validateRow(makeValidRow({ positionFrom: 2, positionTo: 5 }), 1)]
    const buckets = groupRowsIntoBuckets(rows)
    expect(nth(buckets, 0).errors.some((e) => e.includes('must start at position 1'))).toBe(true)
  })

  it('detects gaps between consecutive buckets', () => {
    const rows = [
      validateRow(makeValidRow({ positionFrom: 1, positionTo: 3 }), 1),
      validateRow(makeValidRow({ positionFrom: 5, positionTo: 10 }), 2), // gap: 4 is missing
    ]
    const buckets = groupRowsIntoBuckets(rows)
    expect(nth(buckets, 1).errors.some((e) => e.includes('Gap detected'))).toBe(true)
  })

  it('does not add rewards from rows with validation errors', () => {
    const rows = [
      validateRow({ positionFrom: 1, positionTo: 1, displayName: 'Bad', rewardType: 'gc_coin' }, 1), // missing amount
    ]
    const buckets = groupRowsIntoBuckets(rows)
    expect(nth(buckets, 0).rewards).toHaveLength(0)
    expect(nth(buckets, 0).errors.length).not.toEqual(0)
  })
})

describe('parseCSVContent', () => {
  it('parses the template CSV and produces rows', () => {
    const { rows, error } = parseCSVContent(TEMPLATE_CSV)
    expect(error).toStrictEqual(undefined)
    expect(rows.length).not.toEqual(0)
    // At least the first row (1st Place gc_coin) should be valid
    expect(nth(rows, 0).errors).toHaveLength(0)
    expect(nth(rows, 0).rewardType).toBe('gc_coin')
    expect(nth(rows, 0).amount).toBe(50000)
  })

  it('rejects CSV with only header', () => {
    const { rows, error } = parseCSVContent('positionFrom,positionTo,displayName,rewardType')
    expect(error).toContain('at least one data row')
    expect(rows).toHaveLength(0)
  })

  it('rejects CSV with wrong header', () => {
    const { error } = parseCSVContent('wrong,header\n1,2')
    expect(error).toContain('Invalid CSV header')
  })

  it('skips blank lines', () => {
    const csv = `positionFrom,positionTo,displayName,rewardType,amount
1,3,Winner,gc_coin,5000

4,10,Runner Up,gc_coin,1000`
    const { rows } = parseCSVContent(csv)
    expect(rows).toHaveLength(2)
  })

  it('parses numeric fields correctly', () => {
    const csv = `positionFrom,positionTo,displayName,rewardType,amount
1,3,Winner,gc_coin,50000`
    const { rows } = parseCSVContent(csv)
    expect(nth(rows, 0).positionFrom).toBe(1)
    expect(nth(rows, 0).positionTo).toBe(3)
    expect(nth(rows, 0).amount).toBe(50000)
  })
})
