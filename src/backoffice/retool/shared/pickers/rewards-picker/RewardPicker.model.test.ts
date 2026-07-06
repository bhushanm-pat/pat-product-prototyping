import { describe, expect, it, vi } from 'vitest'

import type { PickerBridge } from '@/backoffice/retool/shared/pickers/common'
import type { GameOption, GamePickerParams, GamePickerScope } from '@/backoffice/retool/shared/pickers/game-picker'
import type {
  OfferOption,
  OfferPickerFilter,
  OfferPickerParams,
} from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import type {
  RandomRewardOption,
  RandomRewardPickerFilter,
  RandomRewardPickerParams,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import type {
  XpVariantOption,
  XpVariantPickerFilter,
  XpVariantPickerParams,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { DEFAULT_REWARD_LIMITS, type RewardPickerConfig } from './config'
import {
  applyRandomRewardCodes,
  collectActiveTypes,
  collectDisabledTypes,
  collectRandomRewardEntries,
  indexOfType,
  toggleType,
} from './RewardPicker.model'
import { coerceRewardList, type Reward } from './types'

function pickerBridge<TOption, TFilter, TParams>(
  overrides: Partial<PickerBridge<TOption, TFilter, TParams>> = {},
): PickerBridge<TOption, TFilter, TParams> {
  return {
    rows: [],
    totalCount: 0,
    isLoading: false,
    error: null,
    knownByCode: new Map<string, TOption>(),
    hydratedCodes: new Set<string>(),
    isHydrating: false,
    setParams: vi.fn(),
    hydrateCodes: vi.fn(),
    retry: vi.fn(),
    ...overrides,
  }
}

function emptyCatalogs(
  randomRewardOverrides: Partial<RewardPickerConfig['catalogs']['randomRewardPicker']> = {},
): RewardPickerConfig['catalogs'] {
  return {
    offerPicker: pickerBridge<OfferOption, OfferPickerFilter, OfferPickerParams>(),
    xpVariantPicker: pickerBridge<XpVariantOption, XpVariantPickerFilter, XpVariantPickerParams>(),
    randomRewardPicker: {
      ...pickerBridge<RandomRewardOption, RandomRewardPickerFilter, RandomRewardPickerParams>({ totalCount: 1 }),
      prefetch: vi.fn(),
      hasPrefetched: false,
      ...randomRewardOverrides,
    },
    gamePicker: pickerBridge<GameOption, GamePickerScope, GamePickerParams>(),
  }
}

function pickerConfig(overrides: Partial<RewardPickerConfig> = {}): RewardPickerConfig {
  return {
    ...DEFAULT_REWARD_LIMITS,
    visibleTypes: ['gc_coin', 'sc_coin', 'random_reward', 'no_win'],
    catalogs: emptyCatalogs(),
    ...overrides,
  }
}

describe('RewardPicker model', () => {
  it('collects active reward types and first index by type', () => {
    const rewards = [
      { type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '10' },
      { type: 'random_reward', rewardCode: null, name: null, rank: 2, randomRewardTemplateCode: 'rr-a' },
      { type: 'random_reward', rewardCode: null, name: null, rank: 3, randomRewardTemplateCode: 'rr-b' },
    ] satisfies Reward[]

    expect(Array.from(collectActiveTypes(rewards))).toEqual(['gc_coin', 'random_reward'])
    expect(indexOfType(rewards, 'random_reward')).toBe(1)
    expect(collectRandomRewardEntries(rewards).map((reward) => reward.randomRewardTemplateCode)).toEqual([
      'rr-a',
      'rr-b',
    ])
  })

  it('enforces no-win exclusivity in disabled types and toggle transitions', () => {
    const config = pickerConfig()
    const gcReward = { type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '10' } satisfies Reward

    expect(collectDisabledTypes(collectActiveTypes([gcReward]), config).has('no_win')).toBe(true)

    const noWinOnly = toggleType([gcReward], 'no_win', collectActiveTypes([gcReward]))
    expect(noWinOnly).toEqual([{ type: 'no_win', rewardCode: null, name: null, rank: 1 }])

    const noWinActive = collectActiveTypes(noWinOnly)
    expect(collectDisabledTypes(noWinActive, config).has('gc_coin')).toBe(true)
    expect(toggleType(noWinOnly, 'gc_coin', noWinActive)).toEqual([
      { type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '' },
    ])
  })

  it('disables random reward only after an empty catalog is known', () => {
    const activeTypes = collectActiveTypes([])

    expect(
      collectDisabledTypes(
        activeTypes,
        pickerConfig({
          catalogs: emptyCatalogs({ hasPrefetched: false, totalCount: 0 }),
        }),
      ).has('random_reward'),
    ).toBe(false)

    expect(
      collectDisabledTypes(
        activeTypes,
        pickerConfig({
          catalogs: emptyCatalogs({ hasPrefetched: true, totalCount: 0 }),
        }),
      ).has('random_reward'),
    ).toBe(true)
  })

  it('replaces random-reward atoms by selected codes while preserving existing matching atoms', () => {
    const rewards = [
      { type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '10' },
      { type: 'random_reward', rewardCode: 'keep', name: 'Keep', rank: 2, randomRewardTemplateCode: 'rr-existing' },
      { type: 'random_reward', rewardCode: null, name: null, rank: 3, randomRewardTemplateCode: 'rr-removed' },
    ] satisfies Reward[]

    expect(applyRandomRewardCodes(rewards, ['rr-existing', 'rr-new'])).toEqual([
      { type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '10' },
      { type: 'random_reward', rewardCode: 'keep', name: 'Keep', rank: 2, randomRewardTemplateCode: 'rr-existing' },
      { type: 'random_reward', rewardCode: null, name: null, rank: 3, randomRewardTemplateCode: 'rr-new' },
    ])
  })

  it('coerces loose hydrated reward rows into reward entries', () => {
    expect(coerceRewardList([{ type: 'gc_coin', rewardCode: 'gc-1', rank: 2, gcAmount: 50 }, null])).toEqual([
      { type: 'gc_coin', rewardCode: 'gc-1', name: null, rank: 2, gcAmount: '50' },
      { type: 'no_win', rewardCode: null, name: null, rank: 0 },
    ])
    expect(coerceRewardList([{ type: 'sc_coin', rewardCode: 'sc-1', rank: '3', scAmount: 10, scBonus: '1' }])).toEqual([
      { type: 'sc_coin', rewardCode: 'sc-1', name: null, rank: 3, scAmount: '10', scBonus: true },
    ])
    expect(
      coerceRewardList([
        { type: 'xp_variant', variantCode: false, xpAmount: ['5'] },
        { type: 'free_spin', count: ['3'], gameCode: false, betValue: { amount: '0.20' } },
      ]),
    ).toEqual([
      { type: 'xp_variant', rewardCode: null, name: null, rank: 0, variantCode: '', xpAmount: '' },
      {
        type: 'free_spin',
        rewardCode: null,
        name: null,
        rank: 0,
        count: 0,
        gameCode: '',
        supplierCode: null,
        bonusCodePrefix: null,
        bonusCode: null,
        betValue: '',
        betLevel: null,
        fallbacks: [],
      },
    ])
    expect(coerceRewardList(null)).toEqual([])
  })
})
