/**
 * TopPicksSwimlane Component
 *
 * Displays a horizontal scrolling swimlane of games with the highest
 * Play Together geo-coverage. Each tile shows the game thumbnail and
 * coverage percentage badge.
 *
 * @module dialogs/PlayTogetherAssistantDialog/TopPicksSwimlane
 */

import { useMemo } from 'react'
import { getTopPlayTogetherGames, type GameCoverageInfo } from '@/app/data/mockPlayTogetherData'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

interface TopPicksSwimlaneProps {
  /** Maximum number of games to show (default: 20) */
  limit?: number
  /** Callback when a game tile is clicked */
  onSelectGame?: (game: GameCoverageInfo) => void
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Top Picks Swimlane mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TopPicksSwimlane({ limit = 20, onSelectGame }: TopPicksSwimlaneProps) {
  const topGames = useMemo(() => {
    return getTopPlayTogetherGames(limit)
  }, [limit])

  const handleTileClick = (game: GameCoverageInfo) => {
    onSelectGame?.(game)
  }

  const handleTileKeyDown = (e: React.KeyboardEvent, game: GameCoverageInfo) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelectGame?.(game)
    }
  }

  return (
    <div className='pt-assistant__section'>
      <h3 className='pt-assistant__section-title'>Top Picks for Play Together</h3>

      <div className='pt-top-picks'>
        <div className='pt-top-picks__swimlane'>
          {topGames.map((game) => (
            <div
              data-testid='top-picks-swimlane-tile-click'
              key={game.code}
              className='pt-top-picks__tile'
              onClick={() => {
                handleTileClick(game)
              }}
              onKeyDown={(e) => {
                handleTileKeyDown(e, game)
              }}
              role='button'
              tabIndex={0}
              title={`${game.title} - ${String(game.coveragePercent)}% coverage`}
            >
              <img
                className='pt-top-picks__tile-image'
                src={game.imageUrl}
                alt={game.title}
                loading='lazy'
                onError={(e) => {
                  // Fallback for missing images
                  e.currentTarget.src = '/assets/images/game-thumbnails/placeholder.webp'
                }}
              />
              <div className='pt-top-picks__tile-badge'>
                <span className={`pt-top-picks__tile-percent pt-top-picks__tile-percent--${game.rating}`}>
                  {game.coveragePercent}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
