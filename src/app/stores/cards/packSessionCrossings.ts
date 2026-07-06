/**
 * Pack-session set crossings
 *
 * Pure helpers for the "One Away" outro: given the album state before and
 * after a pack draw, compute which sets crossed a player-meaningful
 * threshold — incomplete -> complete ("completed") or more-than-one-missing
 * -> exactly-one-missing ("one-away"). Already-claimed sets never cross.
 */

import type { Album, AlbumSet, DrawnCard, OwnedCardEntry } from '@/app/stores/albums/albumTypes'

export type SetCrossingKind = 'completed' | 'one-away'

export interface SetCrossing {
  setId: string
  albumId: string
  setName: string
  setImage: string
  kind: SetCrossingKind
}

interface ComputeSetCrossingsArgs {
  albums: Album[]
  beforeOwned: Map<string, OwnedCardEntry>
  afterOwned: Map<string, OwnedCardEntry>
  claimedSets: Set<string>
  drawn: DrawnCard[]
}

function countMissing(set: AlbumSet, owned: Map<string, OwnedCardEntry>): number {
  return set.cards.reduce((missing, card) => missing + ((owned.get(card.id)?.count ?? 0) > 0 ? 0 : 1), 0)
}

function classifyCrossing(
  set: AlbumSet,
  albumId: string,
  args: Pick<ComputeSetCrossingsArgs, 'beforeOwned' | 'afterOwned'>,
): SetCrossing | null {
  const missingBefore = countMissing(set, args.beforeOwned)
  const missingAfter = countMissing(set, args.afterOwned)

  let kind: SetCrossingKind | null = null
  if (missingBefore > 0 && missingAfter === 0) kind = 'completed'
  else if (missingBefore > 1 && missingAfter === 1) kind = 'one-away'
  if (!kind) return null

  return { setId: set.id, albumId, setName: set.name, setImage: set.image, kind }
}

/**
 * Computes the set crossings produced by a single pack draw.
 *
 * Only sets touched by newly-drawn cards are inspected. Claimed sets are
 * excluded; a draw jumping straight to complete reports only "completed".
 *
 * @param args - Album catalog, ownership before/after the draw, claimed set ids, and the draw results.
 * @returns Crossings in set order of the touched sets.
 */
export function computeSetCrossings(args: ComputeSetCrossingsArgs): SetCrossing[] {
  const touchedSetIds = new Set(args.drawn.filter((d) => d.isNew).map((d) => d.card.setId))
  if (touchedSetIds.size === 0) return []

  const crossings: SetCrossing[] = []
  for (const album of args.albums) {
    for (const set of album.sets) {
      if (!touchedSetIds.has(set.id) || args.claimedSets.has(set.id)) continue
      const crossing = classifyCrossing(set, album.id, args)
      if (crossing) crossings.push(crossing)
    }
  }
  return crossings
}

/**
 * Merges new crossings into a session list: duplicates are skipped and a
 * previously recorded "one-away" upgrades in place to "completed".
 *
 * @param session - Crossings accumulated so far (insertion-ordered).
 * @param fresh - Crossings from the latest draw.
 * @returns The merged, insertion-ordered session list.
 */
export function mergeSessionCrossings(session: SetCrossing[], fresh: SetCrossing[]): SetCrossing[] {
  const merged = [...session]
  for (const crossing of fresh) {
    const existingIndex = merged.findIndex((c) => c.setId === crossing.setId)
    if (existingIndex === -1) {
      merged.push(crossing)
    } else if (merged[existingIndex]?.kind === 'one-away' && crossing.kind === 'completed') {
      merged[existingIndex] = crossing
    }
  }
  return merged
}
