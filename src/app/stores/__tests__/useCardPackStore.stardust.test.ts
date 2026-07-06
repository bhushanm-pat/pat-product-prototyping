import { beforeEach, describe, expect, it } from 'vitest'
import type { PackType } from '@/shared/gamification/cardCollections'
import { useAlbumStore } from '../albums/useAlbumStore'
import { useCardPackStore, STAR_PACK_PRICES, PACK_DEFINITIONS } from '../cards/useCardPackStore'

describe('useCardPackStore — star purchase', () => {
  beforeEach(() => {
    useAlbumStore.setState({ stars: 0 })
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      showToast: false,
      queue: [],
    })
  })

  it('purchaseWithStars succeeds when balance covers the price', () => {
    const price = STAR_PACK_PRICES.basic!
    useAlbumStore.getState().addStars(price)

    const result = useCardPackStore.getState().purchaseWithStars('basic')

    expect(result).toBe(true)
    expect(useAlbumStore.getState().stars).toBe(0)
    expect(useCardPackStore.getState().activePack?.packType).toBe('basic')
    expect(useCardPackStore.getState().phase).toBe('ready')
  })

  it('purchaseWithStars fails when balance is insufficient', () => {
    useAlbumStore.getState().addStars(5) // Less than basic price (15)

    const result = useCardPackStore.getState().purchaseWithStars('basic')

    expect(result).toBe(false)
    expect(useAlbumStore.getState().stars).toBe(5) // Unchanged
    expect(useCardPackStore.getState().activePack).toBeNull()
  })

  it('queues pack when another pack is already open', () => {
    const price = STAR_PACK_PRICES.gold!
    useAlbumStore.getState().addStars(price * 2)

    // Open first pack
    useCardPackStore.getState().purchaseWithStars('gold')
    expect(useCardPackStore.getState().phase).toBe('ready')

    // Buy second while first is open — should queue
    useCardPackStore.getState().purchaseWithStars('gold')
    expect(useCardPackStore.getState().queue).toHaveLength(1)
    expect(useAlbumStore.getState().stars).toBe(0)
  })

  it('returns false for pack types without star pricing', () => {
    useAlbumStore.getState().addStars(1000)

    // 'cheater' and 'royal_purple' are not in STAR_PACK_PRICES
    const result = useCardPackStore.getState().purchaseWithStars('cheater')
    expect(result).toBe(false)
    expect(useAlbumStore.getState().stars).toBe(1000) // Unchanged
  })

  it('deducts correct price per pack type', () => {
    for (const [packType, price] of Object.entries(STAR_PACK_PRICES) as Array<[PackType, number]>) {
      // Reset state for each iteration
      useAlbumStore.setState({ stars: price })
      useCardPackStore.setState({ activePack: null, phase: 'closed', queue: [] })

      const result = useCardPackStore.getState().purchaseWithStars(packType)
      expect(result).toBe(true)
      expect(useAlbumStore.getState().stars).toBe(0)
    }
  })
})

describe('useCardPackStore — card count normalization', () => {
  beforeEach(() => {
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      showToast: false,
      queue: [],
    })
  })

  it('falls back to pack definition card count for invalid custom counts', () => {
    useCardPackStore.getState().addPack('basic', -5)
    useCardPackStore.getState().addPack('gold', Number.NaN)

    expect(useCardPackStore.getState().queue[0]?.cardCount).toBe(PACK_DEFINITIONS.basic.cardCount)
    expect(useCardPackStore.getState().queue[1]?.cardCount).toBe(PACK_DEFINITIONS.gold.cardCount)
  })

  it('floors positive custom card counts', () => {
    useCardPackStore.getState().addAndOpenPack('basic', 2.9)

    expect(useCardPackStore.getState().activePack?.cardCount).toBe(2)
  })
})
