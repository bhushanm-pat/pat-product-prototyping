import { afterEach, describe, expect, it } from 'vitest'
import { CARD_PACK_TYPES, useCardPackStore } from '@/app/stores/cards/useCardPackStore'

function packIdNumber(id: string): number {
  return Number(id.slice('pack-'.length))
}

function queueIdNumbers(): number[] {
  return useCardPackStore.getState().queue.map((pack) => packIdNumber(pack.id))
}

describe('card pack store actions', () => {
  afterEach(() => {
    useCardPackStore.getState().reset()
  })

  it('reset seeds fresh ids and custom packs keep increasing after the seed', () => {
    useCardPackStore.getState().reset()
    const firstSeedIds = queueIdNumbers()

    useCardPackStore.getState().reset()
    const secondSeedIds = queueIdNumbers()

    expect(firstSeedIds).toHaveLength(CARD_PACK_TYPES.length)
    expect(secondSeedIds).toHaveLength(CARD_PACK_TYPES.length)
    expect(Math.min(...secondSeedIds)).toBeGreaterThan(Math.max(...firstSeedIds))

    useCardPackStore.setState({ queue: [], activePack: null, phase: 'closed', showToast: false, sessionCrossings: [] })
    useCardPackStore.getState().addPack('basic')

    expect(queueIdNumbers()).toEqual([Math.max(...secondSeedIds) + 1])
  })
})
