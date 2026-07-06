import { describe, expect, it } from 'vitest'
import type { Album, AlbumCard, DrawnCard, OwnedCardEntry } from '@/app/stores/albums/albumTypes'
import { computeSetCrossings, mergeSessionCrossings, type SetCrossing } from '@/app/stores/cards/packSessionCrossings'

function card(id: string, setId: string): AlbumCard {
  return { id, setId, name: id, rarity: 1, frontImage: `/img/${id}.webp` }
}

function buildAlbum(): Album {
  return {
    id: 'album-test',
    name: 'Test Album',
    season: 1,
    bannerImage: '/banner.webp',
    cardBack: '/back.webp',
    status: 'active',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    sets: [
      {
        id: 'set-a',
        albumId: 'album-test',
        name: 'Set A',
        image: '/a.webp',
        baseColor: 'rgb(0 0 0)',
        headerImage: '/ha.webp',
        cards: [card('a1', 'set-a'), card('a2', 'set-a'), card('a3', 'set-a')],
        rewards: [],
      },
      {
        id: 'set-b',
        albumId: 'album-test',
        name: 'Set B',
        image: '/b.webp',
        baseColor: 'rgb(0 0 0)',
        headerImage: '/hb.webp',
        cards: [card('b1', 'set-b'), card('b2', 'set-b'), card('b3', 'set-b')],
        rewards: [],
      },
    ],
    rewards: [],
  }
}

function owned(...ids: string[]): Map<string, OwnedCardEntry> {
  return new Map(ids.map((id) => [id, { cardId: id, count: 1, isNew: false }]))
}

function drawNew(...ids: string[]): DrawnCard[] {
  const album = buildAlbum()
  const all = album.sets.flatMap((s) => s.cards)
  return ids.map((id) => ({ card: all.find((c) => c.id === id)!, isNew: true, isDuplicate: false }))
}

describe('computeSetCrossings', () => {
  it('reports completed when the last missing card is drawn', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned('a1', 'a2'),
      afterOwned: owned('a1', 'a2', 'a3'),
      claimedSets: new Set(),
      drawn: drawNew('a3'),
    })

    expect(crossings).toEqual([
      { setId: 'set-a', albumId: 'album-test', setName: 'Set A', setImage: '/a.webp', kind: 'completed' },
    ])
  })

  it('reports one-away when a set drops to exactly one missing card', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned('b1'),
      afterOwned: owned('b1', 'b2'),
      claimedSets: new Set(),
      drawn: drawNew('b2'),
    })

    expect(crossings).toEqual([
      { setId: 'set-b', albumId: 'album-test', setName: 'Set B', setImage: '/b.webp', kind: 'one-away' },
    ])
  })

  it('reports only completed when a draw jumps from two missing to none', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned('a1'),
      afterOwned: owned('a1', 'a2', 'a3'),
      claimedSets: new Set(),
      drawn: drawNew('a2', 'a3'),
    })

    expect(crossings.map((c) => c.kind)).toEqual(['completed'])
  })

  it('excludes claimed sets', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned('a1', 'a2'),
      afterOwned: owned('a1', 'a2', 'a3'),
      claimedSets: new Set(['set-a']),
      drawn: drawNew('a3'),
    })

    expect(crossings).toEqual([])
  })

  it('ignores duplicate-only draws and untouched sets', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned('a1', 'a2'),
      afterOwned: owned('a1', 'a2'),
      claimedSets: new Set(),
      drawn: [{ card: card('a1', 'set-a'), isNew: false, isDuplicate: true }],
    })

    expect(crossings).toEqual([])
  })

  it('does not report a set that stays more than one card short', () => {
    const crossings = computeSetCrossings({
      albums: [buildAlbum()],
      beforeOwned: owned(),
      afterOwned: owned('b1'),
      claimedSets: new Set(),
      drawn: drawNew('b1'),
    })

    expect(crossings).toEqual([])
  })
})

describe('mergeSessionCrossings', () => {
  const oneAwayA: SetCrossing = { setId: 'set-a', albumId: 'x', setName: 'A', setImage: '/a', kind: 'one-away' }
  const completedA: SetCrossing = { setId: 'set-a', albumId: 'x', setName: 'A', setImage: '/a', kind: 'completed' }
  const oneAwayB: SetCrossing = { setId: 'set-b', albumId: 'x', setName: 'B', setImage: '/b', kind: 'one-away' }

  it('appends new sets in order and skips duplicates', () => {
    const merged = mergeSessionCrossings([oneAwayA], [oneAwayB, oneAwayA])
    expect(merged).toEqual([oneAwayA, oneAwayB])
  })

  it('upgrades one-away to completed in place', () => {
    const merged = mergeSessionCrossings([oneAwayA, oneAwayB], [completedA])
    expect(merged).toEqual([completedA, oneAwayB])
  })

  it('never downgrades completed to one-away', () => {
    const merged = mergeSessionCrossings([completedA], [oneAwayA])
    expect(merged).toEqual([completedA])
  })
})
