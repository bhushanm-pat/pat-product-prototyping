/**
 * Album-scope reward crediting and the album-completion claim.
 *
 * `creditRewards` is the single grant path for set claims and the album
 * finale: GC/Free SC to the wallet, XP to loyalty, free spins as a fresh
 * offer keyed by scope (`fs-set-…` / `fs-album-…` — unique per scope so
 * grants never merge). The album claim credits FIRST and marks the claim
 * second, so an interrupted ceremony can never lose an earned grant; the
 * `claimedAlbums` guard makes it one-shot (HC-4: the authored album budget
 * pays exactly once).
 */

import { useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import type { Album, AlbumReward, OwnedCardEntry } from './albumTypes'

/**
 * Credits a claimed reward bundle to its owning stores.
 *
 * @param scopeKey - Unique claim scope (`set-${setId}` or `album-${albumId}`).
 * @param rewards - Authored rewards to pay out.
 */
export function creditRewards(scopeKey: string, rewards: AlbumReward[]): void {
  const wallet = useWalletStore.getState()
  for (const reward of rewards) {
    const amount = reward.amount
    if (amount <= 0) continue
    if (reward.type === 'gc') {
      wallet.addGC(amount)
    } else if (reward.type === 'sc') {
      wallet.addSC(amount)
    } else if (reward.type === 'xp') {
      useLoyaltyStore.getState().addXP(amount)
    } else if (reward.type === 'free_spins') {
      useFreeSpinsStore.getState().grantSpins(`fs-${scopeKey}`, amount)
    }
  }
}

interface AlbumClaimStateSlice {
  albums: Album[]
  ownedCards: Map<string, OwnedCardEntry>
  claimedAlbums: Set<string>
}

type ClaimSet = (
  partial: Partial<AlbumClaimStateSlice> | ((state: AlbumClaimStateSlice) => Partial<AlbumClaimStateSlice>),
) => void
type ClaimGet = () => AlbumClaimStateSlice

/**
 * Claims a completed album's authored rewards exactly once.
 *
 * @returns `true` on success; `false` when the album is unknown, incomplete,
 * or already claimed (fail closed).
 */
export function createClaimAlbumRewardsAction(set: ClaimSet, get: ClaimGet): (albumId: string) => boolean {
  return (albumId) => {
    const s = get()
    if (s.claimedAlbums.has(albumId)) return false

    const album = s.albums.find((a) => a.id === albumId)
    if (!album) return false

    const complete = album.sets.every((albumSet) =>
      albumSet.cards.every((card) => (s.ownedCards.get(card.id)?.count ?? 0) > 0),
    )
    if (!complete || album.sets.length === 0) return false

    // Credit first (interruption-safe), then mark the one-shot claim.
    creditRewards(`album-${albumId}`, album.rewards)
    const newClaimed = new Set(s.claimedAlbums)
    newClaimed.add(albumId)
    set({ claimedAlbums: newClaimed })
    return true
  }
}
