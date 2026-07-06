import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { selectActiveAlbumForBrand, useAlbumStore } from '@/app/stores/albums/useAlbumStore'

describe('brand-aware active album selection', () => {
  beforeEach(() => {
    useAlbumStore.getState().reset()
  })

  afterEach(() => {
    useAlbumStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
  })

  it('selects the Frontier Trail album for megabonanza', () => {
    const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'megabonanza')
    expect(album?.name).toBe('Frontier Trail')
    expect(album?.targetBrands).toEqual(['megabonanza'])
  })

  it('selects the generic Cute Animals album for playfame and other brands', () => {
    const albums = useAlbumStore.getState().albums
    expect(selectActiveAlbumForBrand(albums, 'playfame')?.name).toBe('Cute Animals')
    expect(selectActiveAlbumForBrand(albums, 'jackpota')?.name).toBe('Cute Animals')
  })

  it('keeps the generic album countdown honest (end date in the future)', () => {
    const generic = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'playfame')
    expect(new Date(generic?.endDate ?? '').getTime()).toBeGreaterThan(new Date('2026-06-10').getTime())
  })

  it('draws pack cards from the brand-active album only', () => {
    useBrandStore.getState().setBrand('megabonanza')
    const drawn = useAlbumStore.getState().openPack(5)
    expect(drawn.length).toBe(5)
    for (const result of drawn) {
      expect(result.card.setId.startsWith('album-frontier-trail-s4-set-')).toBe(true)
    }
  })

  it('draws generic album cards for playfame', () => {
    useBrandStore.getState().setBrand('playfame')
    const drawn = useAlbumStore.getState().openPack(5)
    expect(drawn.length).toBe(5)
    for (const result of drawn) {
      expect(result.card.setId.startsWith('album-cute-animals-s3-set-')).toBe(true)
    }
  })

  it('exposes frontier artifact names and art on the megabonanza album', () => {
    const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'megabonanza')
    const firstSet = album?.sets[0]
    expect(firstSet?.name).toBe("Lawman's Locker")
    expect(firstSet?.cards[0]?.name).toBe('Tin Star')
    expect(firstSet?.cards[8]?.name).toBe('Golden Star')
    expect(firstSet?.cards[8]?.rarity).toBe(5)
    expect(firstSet?.cards[0]?.frontImage).toBe('/assets/images/cards/sets/frontier/lawman/card-0.webp')
  })
})
