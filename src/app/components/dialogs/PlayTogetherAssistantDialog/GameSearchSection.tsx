/**
 * GameSearchSection Component
 *
 * Provides a search input for creators to check any game's Play Together
 * geo-coverage before loading it. Displays search results with coverage info.
 *
 * @module dialogs/PlayTogetherAssistantDialog/GameSearchSection
 */

import { useState, useMemo, useCallback } from 'react'
import { ChevronRight } from 'lucide-react'
import { Input } from '@/app/components/ui'
import { searchGamesWithCoverage, type GameCoverageInfo, type CoverageRating } from '@/app/data/mockPlayTogetherData'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

interface GameSearchSectionProps {
  /** Callback when a game is selected from results */
  onSelectGame?: (game: GameCoverageInfo) => void
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -------------------------------------------------------------------------- */

/**
 * Get rating label text
 */
function getRatingLabel(rating: CoverageRating): string {
  switch (rating) {
    case 'excellent':
      return 'Excellent'
    case 'good':
      return 'Good'
    case 'limited':
      return 'Some restrictions'
    case 'restricted':
      return 'Heavily restricted'
  }
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Game Search Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GameSearchSection({ onSelectGame }: GameSearchSectionProps) {
  const [query, setQuery] = useState('')

  const searchResults = useMemo(() => {
    return searchGamesWithCoverage(query, 5)
  }, [query])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
  }, [])

  const handleSelectResult = useCallback(
    (game: GameCoverageInfo) => {
      onSelectGame?.(game)
    },
    [onSelectGame],
  )

  return (
    <div className='pt-assistant__section'>
      <h3 className='pt-assistant__section-title'>Check a Game</h3>

      <div className='pt-search'>
        {/* Search input */}
        <div className='pt-search__input-wrapper'>
          <Input
            type='text'
            placeholder='Search games...'
            value={query}
            onChange={handleInputChange}
            autoComplete='off'
          />
        </div>

        {/* Results */}
        {query.length > 0 && (
          <div className='pt-search__results'>
            {searchResults.length > 0 ? (
              searchResults.map((game) => (
                <div
                  data-testid='game-search-section-select-result'
                  key={game.code}
                  className='pt-search__result'
                  onClick={() => {
                    handleSelectResult(game)
                  }}
                  role='button'
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleSelectResult(game)
                    }
                  }}
                >
                  <img
                    src={game.imageUrl}
                    alt={game.title}
                    className='pt-search__result-image'
                    loading='lazy'
                    onError={(e) => {
                      e.currentTarget.src = '/assets/images/game-thumbnails/placeholder.webp'
                    }}
                  />
                  <div className='pt-search__result-info'>
                    <span className='pt-search__result-name'>{game.title}</span>
                    <span className='pt-search__result-coverage'>
                      <span className={`pt-search__result-percent pt-rating--${game.rating}`}>
                        {game.coveragePercent}%
                      </span>
                      <span className='pt-search__result-rating'>{getRatingLabel(game.rating)}</span>
                    </span>
                  </div>
                  <ChevronRight size={16} className='pt-search__result-chevron' />
                </div>
              ))
            ) : (
              <div className='pt-search__empty'>No games found matching "{query}"</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
