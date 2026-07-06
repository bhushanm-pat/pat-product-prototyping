import { beforeEach, describe, expect, it } from 'vitest'

import { getRewardIconUrl, openCardPacksFromRewards } from '@/app/components/dialogs/globalDialogHelpers'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'

describe('getRewardIconUrl', () => {
  it('keeps default PlayFame reward type icons', () => {
    expect(getRewardIconUrl('GC', 'playfame')).toBe('/assets/images/rewards/gold-coins.webp')
    expect(getRewardIconUrl('SC', 'playfame')).toBe('/assets/images/rewards/sweeps-coins.webp')
    expect(getRewardIconUrl('FREE_SPINS', 'playfame')).toBe('/assets/images/rewards/free-spins.webp')
  })

  it('uses MegaBonanza dialog reward icons for coin and free-spins rewards', () => {
    expect(getRewardIconUrl('GC', 'megabonanza')).toBe('/assets/images/megabonanza/dialogs/reward-gc.png')
    expect(getRewardIconUrl('SC', 'megabonanza')).toBe('/assets/images/megabonanza/dialogs/reward-sc.png')
    expect(getRewardIconUrl('FREE_SPINS', 'megabonanza')).toBe(
      '/assets/images/megabonanza/dialogs/reward-free-spins.png',
    )
  })
})

describe('openCardPacksFromRewards', () => {
  beforeEach(() => {
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      showToast: false,
      queue: [],
    })
  })

  it('opens a collectible pack reward through the shared card pack store', () => {
    openCardPacksFromRewards([{ type: 'COLLECTIBLE_PACK', packType: 'diamond' }])

    expect(useCardPackStore.getState().activePack?.packType).toBe('diamond')
    expect(useCardPackStore.getState().phase).toBe('ready')
  })

  it('defaults unknown pack types to basic and queues later packs', () => {
    openCardPacksFromRewards([
      { type: 'GC' },
      { type: 'COLLECTIBLE_PACK', packType: 'unknown' },
      { type: 'COLLECTIBLE_PACK', packType: 'gold' },
    ])

    expect(useCardPackStore.getState().activePack?.packType).toBe('basic')
    expect(useCardPackStore.getState().queue.map((pack) => pack.packType)).toEqual(['gold'])
  })
})
