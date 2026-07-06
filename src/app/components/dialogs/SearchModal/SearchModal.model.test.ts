import { describe, expect, it } from 'vitest'
import {
  getHighlightedSearchTitleParts,
  getSearchModalPopularGames,
  getSearchModalRecentGames,
  getSearchModalResultCountLabel,
  getSearchModalResults,
  hasSearchModalQuery,
  type SearchGame,
} from './SearchModal.model'

const games: SearchGame[] = [
  { code: 'slot-1', title: 'Slot Pro', supplierCode: 'acme-games', tags: ['top'] },
  { code: 'slot-2', title: 'Lucky Sevens', supplierCode: 'acme-games' },
  { code: 'poker-1', title: 'Poker Night', supplierCode: 'beta-games', tags: ['top'] },
  { code: 'roulette-1', title: 'Roulette Royale', supplierCode: 'gamma-games' },
]

describe('SearchModal.model', () => {
  it('detects meaningful search queries after trimming whitespace', () => {
    expect([hasSearchModalQuery(''), hasSearchModalQuery('   '), hasSearchModalQuery('slot')]).toEqual([
      false,
      false,
      true,
    ])
  })

  it('filters results by title or supplier code and applies the result limit', () => {
    expect(getSearchModalResults(games, 'poker').map((game) => game.code)).toEqual(['poker-1'])
    expect(getSearchModalResults(games, 'ACME').map((game) => game.code)).toEqual(['slot-1', 'slot-2'])
    expect(getSearchModalResults(games, 'games', 2).map((game) => game.code)).toEqual(['slot-1', 'slot-2'])
    expect(getSearchModalResults(games, '   ')).toEqual([])
  })

  it('derives popular and recent game swimlanes deterministically', () => {
    const explicitRecent = games.slice(3, 4)

    expect(getSearchModalPopularGames(games).map((game) => game.code)).toEqual(['slot-1', 'poker-1'])
    expect(getSearchModalRecentGames(games, explicitRecent).map((game) => game.code)).toEqual(['roulette-1'])
    expect(getSearchModalRecentGames(games, [], 2).map((game) => game.code)).toEqual(['slot-1', 'slot-2'])
  })

  it('formats singular and plural result-count labels', () => {
    expect([
      getSearchModalResultCountLabel(0),
      getSearchModalResultCountLabel(1),
      getSearchModalResultCountLabel(2),
    ]).toEqual(['0 Results', '1 Result', '2 Results'])
  })

  it('splits highlighted title parts without treating user input as a regex', () => {
    expect(getHighlightedSearchTitleParts('Slot [Pro]', '[')).toEqual([
      { text: 'Slot ', highlighted: false },
      { text: '[', highlighted: true },
      { text: 'Pro]', highlighted: false },
    ])
    expect(getHighlightedSearchTitleParts('Poker Night', undefined)).toEqual([
      { text: 'Poker Night', highlighted: false },
    ])
  })
})
