/**
 * Wild Card ("Wild Horseshoe") album-store actions.
 *
 * A star-premium item that converts into any one missing card of the
 * player's choice on the wild-enabled album. Purchase and redemption are
 * single synchronous state writes that fail closed on every guard: price,
 * visible per-season cap (HC-8 — always displayed, never silent), album
 * membership, and ownership. Redemption writes through the same ownership
 * shape as pack draws so the existing new-card and set-completion flows fire
 * untouched (HC-4: rewards stay the fixed authored amounts — a wild card
 * changes when, not how much).
 */

import {
  WILD_CARD_SEASON_CAP,
  WILD_CARD_STAR_PRICE,
  isSeasonOpen,
  isWildCardAlbum,
} from '@/app/data/prototypes/frontierTrail'
import type { Album, OwnedCardEntry } from './albumTypes'

interface WildCardStateSlice {
  albums: Album[]
  ownedCards: Map<string, OwnedCardEntry>
  stars: number
  wildCards: number
  wildCardsUsedThisSeason: number
}

type WildSet = (
  partial: Partial<WildCardStateSlice> | ((state: WildCardStateSlice) => Partial<WildCardStateSlice>),
) => void
type WildGet = () => WildCardStateSlice

/**
 * Buys one Wild Horseshoe for stars. One synchronous write: stars, held, and
 * season-used move together or not at all.
 *
 * @returns `true` on success; `false` when unaffordable or capped.
 */
export function createPurchaseWildCardAction(set: WildSet, get: WildGet): () => boolean {
  return () => {
    const s = get()
    if (s.stars < WILD_CARD_STAR_PRICE) return false
    if (s.wildCardsUsedThisSeason >= WILD_CARD_SEASON_CAP) return false
    // "Usable this season" cannot be sold after the season has ended (HC-8).
    const wildAlbum = s.albums.find((album) => isWildCardAlbum(album))
    if (!isSeasonOpen(wildAlbum, Date.now())) return false

    set({
      stars: s.stars - WILD_CARD_STAR_PRICE,
      wildCards: s.wildCards + 1,
      wildCardsUsedThisSeason: s.wildCardsUsedThisSeason + 1,
    })
    return true
  }
}

/**
 * Redeems one held Wild Horseshoe for a specific missing card of the
 * wild-enabled album. Ownership is written in the same shape as pack draws
 * (`count: 1, isNew: true`) so the new-card treatment and the existing
 * set-completion claim flow take over naturally.
 *
 * @returns `true` on success; `false` on any guard failure (fail closed).
 */
export function createRedeemWildCardAction(set: WildSet, get: WildGet): (cardId: string) => boolean {
  return (cardId) => {
    const s = get()
    if (s.wildCards <= 0) return false
    if (s.ownedCards.has(cardId)) return false

    const wildAlbum = s.albums.find((album) => isWildCardAlbum(album))
    const card = wildAlbum?.sets.flatMap((albumSet) => albumSet.cards).find((c) => c.id === cardId)
    if (!card) return false

    const newOwned = new Map(s.ownedCards)
    newOwned.set(cardId, { cardId, count: 1, isNew: true })
    set({ ownedCards: newOwned, wildCards: s.wildCards - 1 })
    return true
  }
}
