/**
 * Stable lobby data facade.
 *
 * Raw brand lobby data, flat game selectors, and category routing are split into
 * focused lobby modules. This file preserves the existing public import path.
 */

export { getLobbyCategories, getLobbyData } from '@/app/data/lobby/lobbyData'
export type { LobbyCategory, LobbyData, LobbyGame } from '@/app/data/lobby/lobbyData'
export {
  getLobbyCategoryRoute,
  resolveLobbyCategoryForPath,
  type ResolvedLobbyCategory,
} from '@/app/data/lobby/lobbyCategoryRouting'
export { getLobbyGameByCode, getLobbyGames, getRecentlyPlayedGames } from '@/app/data/lobby/lobbyGameSelectors'
