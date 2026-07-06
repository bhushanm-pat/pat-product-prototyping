import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { selectActiveAlbumForBrand, useAlbumStore } from '@/app/stores/albums/useAlbumStore'
import { useCardPackStore, type SetCrossing } from '@/app/stores/cards/useCardPackStore'

const CROSSING: SetCrossing = { setId: 'set-x', albumId: 'album-x', setName: 'X', setImage: '/x', kind: 'completed' }

/** Returns the active album with all of its cards seeded as owned except `leaveUnowned`. */
function seedAlbumOwnership(leaveUnowned: number) {
  const { albums, ownedCards } = useAlbumStore.getState()
  const active = selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)!
  const newOwned = new Map(ownedCards)
  const allCards = active.sets.flatMap((s) => s.cards)
  for (const [i, card] of allCards.entries()) {
    if (i < allCards.length - leaveUnowned) {
      newOwned.set(card.id, { cardId: card.id, count: 1, isNew: false })
    } else {
      newOwned.delete(card.id)
    }
  }
  useAlbumStore.setState({ ownedCards: newOwned })
  return active
}

describe('useCardPackStore — session outro lifecycle', () => {
  const initialOwned = new Map(useAlbumStore.getState().ownedCards)
  const initialBrand = useBrandStore.getState().activeBrandId

  beforeEach(() => {
    useCardPackStore.setState({
      queue: [],
      activePack: null,
      phase: 'closed',
      showToast: false,
      sessionCrossings: [],
    })
    useAlbumStore.setState({ ownedCards: new Map(initialOwned), claimedSets: new Set() })
    useBrandStore.setState({ activeBrandId: 'jackpota' })
  })

  afterEach(() => {
    useAlbumStore.setState({ ownedCards: new Map(initialOwned), claimedSets: new Set() })
    useBrandStore.setState({ activeBrandId: initialBrand })
  })

  it('shows the outro at final collect when crossings exist on a target brand', () => {
    useCardPackStore.setState({ sessionCrossings: [CROSSING], phase: 'opening' })

    useCardPackStore.getState().onCollectComplete()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('outro')
    expect(s.activePack).toBeNull()
    expect(s.sessionCrossings).toEqual([CROSSING])
  })

  it('closes silently at final collect when no crossings exist', () => {
    useCardPackStore.setState({ sessionCrossings: [], phase: 'opening' })

    useCardPackStore.getState().onCollectComplete()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('closed')
  })

  it('never shows the outro on playfame even with crossings', () => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useCardPackStore.setState({ sessionCrossings: [CROSSING], phase: 'opening' })

    useCardPackStore.getState().onCollectComplete()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('closed')
    expect(s.sessionCrossings).toEqual([])
  })

  it('chains to the next pack before any outro consideration', () => {
    useCardPackStore.setState({
      sessionCrossings: [CROSSING],
      phase: 'opening',
      queue: [{ id: 'p9', packType: 'basic', cardCount: 3 }],
    })

    useCardPackStore.getState().onCollectComplete()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('ready')
    expect(s.activePack?.id).toBe('p9')
    expect(s.sessionCrossings).toEqual([CROSSING])
  })

  it('records crossings when opening completes a set', () => {
    const active = seedAlbumOwnership(1)
    useCardPackStore.setState({
      activePack: { id: 'p1', packType: 'cheater', cardCount: 1 },
      phase: 'ready',
    })

    useCardPackStore.getState().startOpening()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('opening')
    expect(s.sessionCrossings).toHaveLength(1)
    expect(s.sessionCrossings[0]?.kind).toBe('completed')
    expect(active.sets.some((set) => set.id === s.sessionCrossings[0]?.setId)).toBe(true)
  })

  it('records a one-away crossing when a set drops to one missing card', () => {
    seedAlbumOwnership(2)
    useCardPackStore.setState({
      activePack: { id: 'p1', packType: 'cheater', cardCount: 1 },
      phase: 'ready',
    })

    useCardPackStore.getState().startOpening()

    const s = useCardPackStore.getState()
    expect(s.sessionCrossings.map((c) => c.kind)).toEqual(['one-away'])
  })

  it('outro yields to a newly arriving pack and crossings persist', () => {
    useCardPackStore.setState({ sessionCrossings: [CROSSING], phase: 'outro' })

    useCardPackStore.getState().addAndOpenPack('basic', 3)

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('ready')
    expect(s.activePack?.packType).toBe('basic')
    expect(s.sessionCrossings).toEqual([CROSSING])
  })

  it('dismissOutro closes everything and clears crossings', () => {
    useCardPackStore.setState({ sessionCrossings: [CROSSING], phase: 'outro' })

    useCardPackStore.getState().dismissOutro()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('closed')
    expect(s.sessionCrossings).toEqual([])
  })

  it('closePack during the outro clears crossings too', () => {
    useCardPackStore.setState({ sessionCrossings: [CROSSING], phase: 'outro' })

    useCardPackStore.getState().closePack()

    const s = useCardPackStore.getState()
    expect(s.phase).toBe('closed')
    expect(s.sessionCrossings).toEqual([])
  })
})
