import { describe, expect, it } from 'vitest'

import {
  CURRENCY_FILTER_OPTIONS,
  PURCHASE_CURRENCY_OPTIONS,
  PURCHASE_OFFER_FILTER,
  XP_VARIANT_FILTER,
  shouldEnsureGameTypes,
  shouldEnsureQuestSuppliers,
  visibleFieldsForEvent,
} from './QuestEventFields.model'

describe('QuestEventFields model', () => {
  it('shows wager/play fields with providers and game type filters', () => {
    expect(Array.from(visibleFieldsForEvent('WAGER'))).toEqual([
      'unitsToCompletion',
      'currencyFilter',
      'minWager',
      'gameCodes',
      'suppliers',
      'gameTypes',
    ])
    expect(shouldEnsureGameTypes('WAGER')).toBe(true)
    expect(shouldEnsureQuestSuppliers('WAGER')).toBe(true)
  })

  it('shows purchase threshold fields without game types', () => {
    expect(Array.from(visibleFieldsForEvent('PURCHASE'))).toEqual([
      'unitsToCompletion',
      'purchaseCurrency',
      'minAmount',
      'countryPurchaseThresholds',
      'gameCodes',
      'suppliers',
    ])
    expect(shouldEnsureGameTypes('PURCHASE')).toBe(false)
  })

  it('keeps non-progress lifecycle events provider-scoped except daily streaks', () => {
    expect(Array.from(visibleFieldsForEvent('PASS_KYC'))).toEqual(['gameCodes', 'suppliers'])
    expect(Array.from(visibleFieldsForEvent('DAILY_ACTIVITY_STREAK'))).toEqual(['unitsToCompletion'])
    expect(shouldEnsureQuestSuppliers('PASS_KYC')).toBe(true)
    expect(shouldEnsureQuestSuppliers('DAILY_ACTIVITY_STREAK')).toBe(false)
  })

  it('centralizes picker filters and select option projections', () => {
    expect(XP_VARIANT_FILTER).toEqual({ active: true })
    expect(PURCHASE_OFFER_FILTER).toEqual({ type: 'reward', active: true })
    expect(CURRENCY_FILTER_OPTIONS).toEqual([
      { value: 'SC', label: 'Sweeps Coins (SC)' },
      { value: 'GC', label: 'Gold Coins (GC)' },
    ])
    expect(PURCHASE_CURRENCY_OPTIONS).toEqual([{ value: 'USD', label: 'USD' }])
  })
})
