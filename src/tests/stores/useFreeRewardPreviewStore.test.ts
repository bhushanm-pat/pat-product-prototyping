/**
 * Tests for the free reward preview store's sanitize-on-write behavior.
 *
 * The store owns sanitization so the demo-ui section and preview dialog can
 * read state directly without drift-repair effects: prizes and pool types are
 * normalized on write.
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'
import { useFreeRewardPreviewData, useFreeRewardPreviewStore } from '@/app/stores/features/useFreeRewardPreviewStore'

function resetStore(): void {
  useFreeRewardPreviewStore.setState({
    isOpen: false,
    enabledTypes: FREE_REWARD_FEATURE_KEYS,
    prizes: [],
    replayKey: 0,
  })
}

describe('useFreeRewardPreviewStore sanitize-on-write', () => {
  beforeEach(resetStore)
  afterEach(() => {
    vi.restoreAllMocks()
    resetStore()
  })

  it('setEnabledTypes drops unknown and duplicate keys into canonical order', () => {
    useFreeRewardPreviewStore.getState().setEnabledTypes(['sc', 'gc', 'gc', 'removed_reward' as never])

    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['gc', 'sc'])
  })

  it('setEnabledTypes falls back to gc when no key survives normalization', () => {
    useFreeRewardPreviewStore.getState().setEnabledTypes(['removed_reward' as never])

    expect(useFreeRewardPreviewStore.getState().enabledTypes).toEqual(['gc'])
  })

  it('setEnabledTypes filters existing prizes to the new pool', () => {
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['gc', 'sc'],
      prizes: [
        { code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } },
        { code: 'sc', featureKey: 'sc', data: { scAmount: 5 } },
      ],
    })

    useFreeRewardPreviewStore.getState().setEnabledTypes(['gc'])

    expect(useFreeRewardPreviewStore.getState().prizes.map((prize) => prize.featureKey)).toEqual(['gc'])
  })

  it('setEnabledTypes regenerates a combo when no prize survives the new pool', () => {
    // Force the generator to a deterministic single gc prize (1_000 from the gc pool).
    vi.spyOn(Math, 'random').mockReturnValue(0)
    useFreeRewardPreviewStore.setState({
      enabledTypes: ['sc'],
      prizes: [{ code: 'sc', featureKey: 'sc', data: { scAmount: 5 } }],
    })

    useFreeRewardPreviewStore.getState().setEnabledTypes(['gc'])

    expect(useFreeRewardPreviewStore.getState().prizes).toEqual([
      { code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } },
    ])
  })

  it('setPrizes drops prizes outside the enabled pool', () => {
    useFreeRewardPreviewStore.setState({ enabledTypes: ['gc'], prizes: [] })

    useFreeRewardPreviewStore.getState().setPrizes([
      { code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } },
      { code: 'sc', featureKey: 'sc', data: { scAmount: 5 } },
    ])

    expect(useFreeRewardPreviewStore.getState().prizes.map((prize) => prize.featureKey)).toEqual(['gc'])
  })

  it('setPrizes sanitizes against normalized enabled types even when stored pool is stale', () => {
    // A raw, never-normalized pool can land in state via persistence; setPrizes must still produce a usable combo.
    useFreeRewardPreviewStore.setState({ enabledTypes: ['removed_reward' as never], prizes: [] })

    useFreeRewardPreviewStore.getState().setPrizes([{ code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } }])

    expect(useFreeRewardPreviewStore.getState().prizes).toEqual([
      { code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } },
    ])
  })

  it('setPrizes regenerates a combo when nothing survives the pool filter', () => {
    // Force the generator to a deterministic single gc prize (1_000 from the gc pool).
    vi.spyOn(Math, 'random').mockReturnValue(0)
    useFreeRewardPreviewStore.setState({ enabledTypes: ['gc'], prizes: [] })

    useFreeRewardPreviewStore.getState().setPrizes([{ code: 'removed', featureKey: 'removed_reward' as never }])

    expect(useFreeRewardPreviewStore.getState().prizes).toEqual([
      { code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } },
    ])
  })

  it('setPrizes bumps replayKey so the dialog remounts', () => {
    const before = useFreeRewardPreviewStore.getState().replayKey

    useFreeRewardPreviewStore.getState().setPrizes([{ code: 'gc', featureKey: 'gc', data: { gcAmount: 1_000 } }])

    expect(useFreeRewardPreviewStore.getState().replayKey).toBe(before + 1)
  })

  it('useFreeRewardPreviewData re-renders selected data after a sanitizing write', () => {
    const { result } = renderHook(() => useFreeRewardPreviewData())

    act(() => {
      useFreeRewardPreviewStore.getState().setEnabledTypes(['gc', 'removed_reward' as never])
    })

    expect(result.current.enabledTypes).toEqual(['gc'])
  })
})
