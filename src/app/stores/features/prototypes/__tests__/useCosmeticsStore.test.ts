import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mergeFacts, newlyUnlockedFrame, unlockedFrames, EMPTY_FACTS } from '@/app/data/prototypes/seriesFrames'
import { mergedCareerFacts, useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'

describe('seriesFrames data', () => {
  it('maps facts to unlocked frames', () => {
    expect(unlockedFrames(EMPTY_FACTS)).toEqual([])
    expect(unlockedFrames({ bankedResult: true, bestRank: null })).toEqual(['finisher'])
    expect(unlockedFrames({ bankedResult: true, bestRank: 10 })).toEqual(['finisher', 'top10'])
    expect(unlockedFrames({ bankedResult: true, bestRank: 1 })).toEqual(['finisher', 'top10', 'champion'])
  })

  it('merges facts monotonically', () => {
    const merged = mergeFacts({ bankedResult: true, bestRank: 4 }, { bestRank: 12 })
    expect(merged).toEqual({ bankedResult: true, bestRank: 4 })
    expect(mergeFacts(EMPTY_FACTS, { bestRank: 7 })).toEqual({ bankedResult: false, bestRank: 7 })
  })

  it('reports the highest newly unlocked frame', () => {
    expect(newlyUnlockedFrame(EMPTY_FACTS, { bankedResult: true, bestRank: 1 })?.id).toBe('champion')
    expect(newlyUnlockedFrame({ bankedResult: true, bestRank: 5 }, { bankedResult: true, bestRank: 3 })).toBeNull()
  })
})

describe('useCosmeticsStore', () => {
  beforeEach(() => {
    useCosmeticsStore.getState().reset()
  })

  afterEach(() => {
    useCosmeticsStore.getState().reset()
  })

  it('records facts monotonically per brand and merges account-wide', () => {
    const store = useCosmeticsStore.getState()
    store.noteSeriesFacts('jackpota', { bankedResult: true, bestRank: 8 })
    store.noteSeriesFacts('jackpota', { bestRank: 15 }) // worse — ignored
    store.noteSeriesFacts('ace', { bestRank: 1 })

    expect(useCosmeticsStore.getState().facts.jackpota).toEqual({ bankedResult: true, bestRank: 8 })
    const merged = mergedCareerFacts(useCosmeticsStore.getState().facts)
    expect(merged).toEqual({ bankedResult: true, bestRank: 1 })
    expect(unlockedFrames(merged)).toEqual(['finisher', 'top10', 'champion'])
  })

  it('marks the recent unlock on a new tier and clears it on demand', () => {
    const store = useCosmeticsStore.getState()
    store.noteSeriesFacts('jackpota', { bankedResult: true })
    expect(useCosmeticsStore.getState().recentUnlock).toBe('finisher')

    store.noteSeriesFacts('jackpota', { bankedResult: true }) // no change — keeps marker
    expect(useCosmeticsStore.getState().recentUnlock).toBe('finisher')

    useCosmeticsStore.getState().clearRecentUnlock()
    expect(useCosmeticsStore.getState().recentUnlock).toBeNull()
  })

  it('equips and unequips the account-level frame', () => {
    useCosmeticsStore.getState().equipFrame('champion')
    expect(useCosmeticsStore.getState().equippedFrame).toBe('champion')
    useCosmeticsStore.getState().equipFrame(null)
    expect(useCosmeticsStore.getState().equippedFrame).toBeNull()
  })
})
