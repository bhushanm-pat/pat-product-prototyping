import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { WILD_CARD_SEASON_CAP, WILD_CARD_STAR_PRICE } from '@/app/data/prototypes/frontierTrail'
import { selectActiveAlbumForBrand, useAlbumStore } from '@/app/stores/albums/useAlbumStore'

function wildAlbum() {
  const album = selectActiveAlbumForBrand(useAlbumStore.getState().albums, 'megabonanza')
  if (!album) throw new Error('expected the MB wild album in seed data')
  return album
}

function firstMissingCardId(): string {
  const { ownedCards } = useAlbumStore.getState()
  const card = wildAlbum()
    .sets.flatMap((set) => set.cards)
    .find((c) => !ownedCards.has(c.id))
  if (!card) throw new Error('expected a missing card in seed data')
  return card.id
}

function firstOwnedCardId(): string {
  const { ownedCards } = useAlbumStore.getState()
  const card = wildAlbum()
    .sets.flatMap((set) => set.cards)
    .find((c) => ownedCards.has(c.id))
  if (!card) throw new Error('expected an owned card in seed data')
  return card.id
}

describe('useAlbumStore wild card actions', () => {
  beforeEach(() => {
    useAlbumStore.getState().reset()
    useBrandStore.getState().setBrand('megabonanza')
  })
  afterEach(() => {
    useAlbumStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
  })

  it('purchase spends stars and moves held + season-used together', () => {
    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE + 10)

    expect(useAlbumStore.getState().purchaseWildCard()).toBe(true)

    const s = useAlbumStore.getState()
    expect(s.stars).toBe(10)
    expect(s.wildCards).toBe(1)
    expect(s.wildCardsUsedThisSeason).toBe(1)
  })

  it('purchase fails closed when unaffordable and when capped', () => {
    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE - 1)
    expect(useAlbumStore.getState().purchaseWildCard()).toBe(false)
    expect(useAlbumStore.getState().wildCards).toBe(0)
    expect(useAlbumStore.getState().stars).toBe(WILD_CARD_STAR_PRICE - 1)

    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE * WILD_CARD_SEASON_CAP * 2)
    for (let i = 0; i < WILD_CARD_SEASON_CAP; i++) {
      expect(useAlbumStore.getState().purchaseWildCard()).toBe(true)
    }
    const starsAtCap = useAlbumStore.getState().stars
    expect(useAlbumStore.getState().purchaseWildCard()).toBe(false)
    expect(useAlbumStore.getState().stars).toBe(starsAtCap)
    expect(useAlbumStore.getState().wildCards).toBe(WILD_CARD_SEASON_CAP)
  })

  it('redeem turns a missing wild-album card into an owned new card', () => {
    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE)
    useAlbumStore.getState().purchaseWildCard()
    const cardId = firstMissingCardId()

    expect(useAlbumStore.getState().redeemWildCard(cardId)).toBe(true)

    const s = useAlbumStore.getState()
    expect(s.ownedCards.get(cardId)).toEqual({ cardId, count: 1, isNew: true })
    expect(s.wildCards).toBe(0)
  })

  it('redeem fails closed on owned cards, foreign ids, and zero held', () => {
    const missing = firstMissingCardId()
    expect(useAlbumStore.getState().redeemWildCard(missing)).toBe(false)

    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE)
    useAlbumStore.getState().purchaseWildCard()

    expect(useAlbumStore.getState().redeemWildCard(firstOwnedCardId())).toBe(false)
    expect(useAlbumStore.getState().redeemWildCard('cute-pets-card-0')).toBe(false)
    expect(useAlbumStore.getState().wildCards).toBe(1)
  })

  it('redeeming the last missing card of a set leaves the set claimable', () => {
    // Gold Rush is seeded 8/9 — its missing card is the set's last
    const goldRush = wildAlbum().sets.find((set) => set.name === 'Gold Rush')
    if (!goldRush) throw new Error('expected the Gold Rush set')
    const missing = goldRush.cards.find((c) => !useAlbumStore.getState().ownedCards.has(c.id))
    if (!missing) throw new Error('expected Gold Rush to have one missing card')

    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE)
    useAlbumStore.getState().purchaseWildCard()
    expect(useAlbumStore.getState().redeemWildCard(missing.id)).toBe(true)

    const ownedInSet = goldRush.cards.filter((c) => useAlbumStore.getState().ownedCards.has(c.id)).length
    expect(ownedInSet).toBe(goldRush.cards.length)
    expect(useAlbumStore.getState().claimedSets.has(goldRush.id)).toBe(false)
    useAlbumStore.getState().claimSetRewards(goldRush.id)
    expect(useAlbumStore.getState().claimedSets.has(goldRush.id)).toBe(true)
  })

  it('reset clears held and season-used counters', () => {
    useAlbumStore.getState().addStars(WILD_CARD_STAR_PRICE)
    useAlbumStore.getState().purchaseWildCard()
    useAlbumStore.getState().reset()

    expect(useAlbumStore.getState().wildCards).toBe(0)
    expect(useAlbumStore.getState().wildCardsUsedThisSeason).toBe(0)
  })
})
