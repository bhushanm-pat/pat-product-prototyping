import type { LobbyGame } from '@/app/data/getLobbyGames'

/**
 * Resolves the best thumbnail URL for a search result or default search tile.
 */
export function resolveSearchThumbnailSrc(game: LobbyGame, thumbnailBasePath: string): string {
  return game.thumbnailPath ?? `${thumbnailBasePath}/${game.code}.webp`
}
