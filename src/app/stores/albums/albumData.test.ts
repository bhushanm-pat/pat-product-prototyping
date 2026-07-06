import { describe, expect, it } from 'vitest'

import { buildAlbums, seedOwnedCards } from '@/app/stores/albums/albumData'

describe('albumData seed ownership', () => {
  it('seeds owned cards deterministically across calls', () => {
    const albums = buildAlbums()

    expect(Array.from(seedOwnedCards(albums).entries())).toEqual(Array.from(seedOwnedCards(albums).entries()))
  })
})
