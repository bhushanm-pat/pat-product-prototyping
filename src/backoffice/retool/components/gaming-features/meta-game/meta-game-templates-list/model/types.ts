/**
 * Row + filter types for the place-puzzle (Meta Game) templates list.
 * Mirrors `db/queries/place_puzzle_templates_list.sql` projection.
 */

/** One row in the place-puzzle (Meta Game) templates list — mirrors the
 *  SELECT shape of `db/queries/place_puzzle_templates_list.sql`. */
export interface PlacePuzzleTemplateRow {
  id: number
  code: string
  isActive: boolean
  status: 'active' | 'inactive' | string
  gameType: string
  expiresAfterHours: number
  name: string
  homePageIcon: string
  levelsCount: number
  createdAt: string
  modifiedAt: string
}

/** Toolbar filters bound to the templates list. `active` is the discriminator
 *  for the active/inactive/all toggle (empty string == all). */
export interface PlacePuzzleTemplatesFilters {
  search: string
  active: '' | 'true' | 'false'
}
