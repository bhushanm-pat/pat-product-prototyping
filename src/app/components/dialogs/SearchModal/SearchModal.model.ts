export interface SearchGame {
  code: string
  title: string
  supplierCode: string
  thumbnail?: string
  tags?: string[]
}

export interface HighlightedTitlePart {
  highlighted: boolean
  text: string
}

const DEFAULT_SEARCH_LIMIT = 20
const DEFAULT_POPULAR_LIMIT = 10
const DEFAULT_RECENT_LIMIT = 6

/**
 * Returns whether a query should show search results instead of default sections.
 */
export function hasSearchModalQuery(query: string): boolean {
  return query.trim().length > 0
}

/**
 * Filters games by title or supplier code using case-insensitive matching.
 */
export function getSearchModalResults(
  games: readonly SearchGame[],
  query: string,
  limit: number = DEFAULT_SEARCH_LIMIT,
): SearchGame[] {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return []

  return games
    .filter(
      (game) =>
        game.title.toLowerCase().includes(normalizedQuery) || game.supplierCode.toLowerCase().includes(normalizedQuery),
    )
    .slice(0, limit)
}

/**
 * Returns top-tagged games for the default popular swimlane.
 */
export function getSearchModalPopularGames(
  games: readonly SearchGame[],
  limit: number = DEFAULT_POPULAR_LIMIT,
): SearchGame[] {
  return games.filter((game) => game.tags?.includes('top')).slice(0, limit)
}

/**
 * Returns explicit recently played games or a deterministic mock fallback.
 */
export function getSearchModalRecentGames(
  games: readonly SearchGame[],
  recentlyPlayedGames: readonly SearchGame[],
  limit: number = DEFAULT_RECENT_LIMIT,
): SearchGame[] {
  if (recentlyPlayedGames.length > 0) return [...recentlyPlayedGames]
  return games.slice(0, limit)
}

/**
 * Returns a localized result-count label for the current search results.
 */
export function getSearchModalResultCountLabel(count: number): string {
  return `${String(count)} ${count === 1 ? 'Result' : 'Results'}`
}

/**
 * Splits a title into regex-safe highlighted parts for rendering.
 */
export function getHighlightedSearchTitleParts(title: string, highlight: string | undefined): HighlightedTitlePart[] {
  if (!highlight) return [{ text: title, highlighted: false }]

  const escapedHighlight = escapeRegExp(highlight)
  const splitRegex = new RegExp(`(${escapedHighlight})`, 'gi')
  const matchRegex = new RegExp(`^${escapedHighlight}$`, 'i')

  return title.split(splitRegex).map((part) => ({
    text: part,
    highlighted: matchRegex.test(part),
  }))
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
