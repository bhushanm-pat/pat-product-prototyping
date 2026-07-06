/**
 * CurrentGameCard Component
 *
 * Displays the current game's Play Together coverage information.
 * Shows game name and coverage percentage with color-coded bar.
 * When not on a game page, shows a prompt to navigate to a game.
 *
 * @module dialogs/PlayTogetherAssistantDialog/CurrentGameCard
 */

import type { CurrentGameCoverage } from '@/app/data/mockPlayTogetherData'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

interface CurrentGameCardProps {
  /** Current game coverage data, or null if not on a game page */
  game: CurrentGameCoverage | null
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Current Game Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CurrentGameCard({ game }: CurrentGameCardProps) {
  return (
    <div className='pt-assistant__section'>
      <h3 className='pt-assistant__section-title'>Current Game</h3>

      <div className='pt-current-game'>
        {game ? (
          <>
            {/* Header: Game name and coverage percent */}
            <div className='pt-current-game__header'>
              <h4 className='pt-current-game__name'>{game.title}</h4>
              <span className={`pt-current-game__coverage pt-current-game__coverage--${game.rating}`}>
                {game.coveragePercent}%
              </span>
            </div>

            {/* Progress bar */}
            <div className='pt-current-game__bar'>
              <div
                className={`pt-current-game__bar-fill pt-current-game__bar-fill--${game.rating}`}
                style={{ width: `${String(game.coveragePercent)}%` }}
              />
            </div>
          </>
        ) : (
          <p className='pt-current-game__no-game'>Navigate to a game to see its coverage</p>
        )}
      </div>
    </div>
  )
}
