/**
 * Row + filter types for the place-puzzle (Meta Game) instances list.
 * Mirrors `db/queries/place_puzzle_instances_list.sql` projection.
 */

/** One row in the place-puzzle instances list. */
export interface PlacePuzzleInstanceRow {
  id: number
  code: string
  accountId: number
  accountHash: string
  templateId: number
  templateCode: string
  templateName: string
  gameType: string
  status: string
  expiresAt: string
  createdAt: string
  modifiedAt: string
}

/** Toolbar filters for the instances list. `status` is the literal
 *  the prod retool uses. `active` maps to DB status `assigned`. */
export interface PlacePuzzleInstancesFilters {
  search: string
  status: 'all' | 'active' | 'completed' | 'expired'
}
