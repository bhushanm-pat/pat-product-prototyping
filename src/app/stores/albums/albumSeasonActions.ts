/**
 * Season close-out ("Season Finale & Trail Vault") album-store actions.
 *
 * The settlement that runs once when the authored season end passes (F1
 * rule, C3' critique): earned-but-unclaimed completed-album rewards
 * AUTO-CREDIT through the same one-shot `claimAlbumRewards` path the player
 * uses (HC-8: the clock cannot confiscate what completion earned); held Wild
 * Horseshoes expire exactly as disclosed at purchase; residual stars convert
 * into banked next-season packs at a fixed, pre-disclosed salvage rate. The
 * whole settlement is a guarded check-and-set — double mounts (lobby tile +
 * journal) are no-ops, and nothing here ever creates a decision at the
 * deadline (HC-9: no pressure, just settlement).
 */

import { VAULT_PACK_CAP, VAULT_STAR_RATE } from '@/app/data/prototypes/frontierTrail'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import type { Album, OwnedCardEntry } from './albumTypes'

/** What the Trail Vault banked at season close. */
export interface SeasonVault {
  bankedPacks: number
  forSeason: number
  fromAlbumId: string
}

/** Once-only recap snapshot frozen at settlement. */
export interface SeasonRecap {
  albumId: string
  albumName: string
  owned: number
  total: number
  setsCompleted: number
  setsTotal: number
  starsConverted: number
  starsExpired: number
  bankedPacks: number
  autoCredited: boolean
}

interface SeasonStateSlice {
  albums: Album[]
  ownedCards: Map<string, OwnedCardEntry>
  stars: number
  wildCards: number
  wildCardsUsedThisSeason: number
  claimedAlbums: Set<string>
  closedSeasons: Set<string>
  vault: SeasonVault | null
  recap: SeasonRecap | null
  recapSeen: Set<string>
  claimAlbumRewards: (albumId: string) => boolean
}

type SeasonSet = (partial: Partial<SeasonStateSlice> | ((state: SeasonStateSlice) => Partial<SeasonStateSlice>)) => void
type SeasonGet = () => SeasonStateSlice

function countOwnedInAlbum(album: Album, ownedCards: Map<string, OwnedCardEntry>): number {
  return album.sets.reduce((sum, set) => sum + set.cards.filter((card) => ownedCards.has(card.id)).length, 0)
}

function countCompletedSets(album: Album, ownedCards: Map<string, OwnedCardEntry>): number {
  return album.sets.filter((set) => set.cards.every((card) => ownedCards.has(card.id))).length
}

/**
 * Builds the one-shot season close-out action.
 *
 * @param set - Store setter.
 * @param get - Store getter (must expose `claimAlbumRewards`).
 * @returns Action settling an album's season at/after its end date.
 */
export function createCloseOutSeasonAction(set: SeasonSet, get: SeasonGet): (albumId: string, nowMs: number) => void {
  return (albumId, nowMs) => {
    const s = get()
    if (s.closedSeasons.has(albumId)) return
    const album = s.albums.find((a) => a.id === albumId)
    if (!album || nowMs < Date.parse(album.endDate)) return

    // F1: completion earned it — credit BEFORE marking closed. The claim
    // action's own claimed/complete guards make this one-shot and a no-op
    // for incomplete or already-claimed albums.
    const autoCredited = s.claimAlbumRewards(albumId)

    set((state) => {
      const bankedPacks = Math.min(Math.floor(state.stars / VAULT_STAR_RATE), VAULT_PACK_CAP)
      const starsConverted = bankedPacks * VAULT_STAR_RATE
      const owned = countOwnedInAlbum(album, state.ownedCards)
      const hadActivity = owned > 0 || state.stars > 0 || state.wildCardsUsedThisSeason > 0

      const closed = new Set(state.closedSeasons)
      closed.add(albumId)

      return {
        closedSeasons: closed,
        stars: 0,
        wildCards: 0,
        vault: bankedPacks > 0 ? { bankedPacks, forSeason: album.season + 1, fromAlbumId: albumId } : state.vault,
        recap: hadActivity
          ? {
              albumId,
              albumName: album.name,
              owned,
              total: album.sets.reduce((sum, set2) => sum + set2.cards.length, 0),
              setsCompleted: countCompletedSets(album, state.ownedCards),
              setsTotal: album.sets.length,
              starsConverted,
              starsExpired: state.stars - starsConverted,
              bankedPacks,
              autoCredited,
            }
          : state.recap,
      }
    })
  }
}

/**
 * Builds the recap dismissal action.
 *
 * @param set - Store setter.
 * @returns Action marking an album's recap as seen.
 */
export function createMarkRecapSeenAction(set: SeasonSet): (albumId: string) => void {
  return (albumId) => {
    set((state) => {
      const seen = new Set(state.recapSeen)
      seen.add(albumId)
      return { recap: state.recap?.albumId === albumId ? null : state.recap, recapSeen: seen }
    })
  }
}

/**
 * Builds the vault grant action: banked packs queue when an active album of
 * a HIGHER season appears for the vault's lineage (next season opened).
 *
 * @param set - Store setter.
 * @param get - Store getter.
 * @param resolveActiveAlbum - Resolves the current brand's active album.
 * @returns Action granting the vault at most once.
 */
export function createGrantVaultIfDueAction(
  set: SeasonSet,
  get: SeasonGet,
  resolveActiveAlbum: (albums: Album[]) => Album | undefined,
): () => void {
  return () => {
    const s = get()
    if (!s.vault) return
    const active = resolveActiveAlbum(s.albums)
    if (!active || active.season < s.vault.forSeason) return

    const { addPack } = useCardPackStore.getState()
    for (let i = 0; i < s.vault.bankedPacks; i++) addPack('basic')
    set({ vault: null })
  }
}
