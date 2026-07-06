import type { AlbumCard } from '@/app/stores/albums/useAlbumStore'

/**
 * Presentation-ready card state for one CardSetDetail grid cell.
 *
 * The stateful shell builds these values from album ownership, selection, recycle, and wild-card state so grid
 * rendering can stay presentational.
 */
export interface CardSetGridCard {
  card: AlbumCard
  isOwned: boolean
  count: number
  isNew: boolean
  index: number
  selected: boolean
  dimmed: boolean
  recycleSelected: number
  recycleAvailable: number
  isDissolving: boolean
  wildSelectable: boolean
}

/**
 * Normalized progress values displayed by the CardSetDetail progress and claim area.
 *
 * The percent is precomputed by the model layer so presentational modules only render the supplied display state.
 */
export interface CardSetProgressView {
  owned: number
  total: number
  percent: number
}
