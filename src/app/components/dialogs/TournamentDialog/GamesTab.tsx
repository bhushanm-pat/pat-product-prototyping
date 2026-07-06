/**
 * GamesTab
 *
 * Grid of eligible tournament games. Displays 9 game thumbnails in a 3-column
 * layout. Games are clickable only when the tournament is running and the user
 * has joined.
 *
 * Production: gamesList grid 3 columns, gap 8 (mobile)
 * gameItem: width 100%, aspectRatio 0.72, marginBottom 0, marginRight 0, padding 4
 */
import { m } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import type { Tournament } from '@/app/types/tournament'
import { TOKENS, GAME_THUMBNAILS } from './tournamentConstants'

interface GamesTabProps {
  tournament: Tournament
  onPlayGame: () => void
}

/**
 * Renders the Games Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GamesTab({ tournament, onPlayGame }: GamesTabProps) {
  const isRunning = tournament.status === 'RUNNING'

  return (
    <div>
      {/* Games label */}
      {isRunning && tournament.joined && (
        <div
          style={sx({
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: '14px',
            fontWeight: 700,
            padding: '8px 0',
            color: TOKENS.subTextLight,
          })}
        >
          Select a game to play
        </div>
      )}

      {/* Games grid - Production: 3 columns, gap 8 */}
      <div
        style={sx({
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          width: '100%',
        })}
      >
        {GAME_THUMBNAILS.slice(0, 9).map((thumbnail, index) => (
          <m.button
            data-testid='games-tab-play-game'
            key={thumbnail}
            type='button'
            onClick={onPlayGame}
            disabled={!isRunning || !tournament.joined}
            style={sx({
              width: '100%',
              aspectRatio: '0.72',
              borderRadius: '4px',
              overflow: 'hidden',
              border: 'none',
              padding: '4px',
              background: 'transparent',
              cursor: isRunning && tournament.joined ? 'pointer' : 'not-allowed',
              opacity: isRunning && tournament.joined ? 1 : 0.5,
            })}
          >
            <img
              src={thumbnail}
              alt={`Game ${String(index + 1)}`}
              style={sx({
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '4px',
              })}
            />
          </m.button>
        ))}
      </div>

      {!tournament.joined && isRunning && (
        <p
          style={sx({
            fontSize: '12px',
            textAlign: 'center',
            marginTop: '16px',
            color: TOKENS.subTextLight,
          })}
        >
          Join the tournament to play these games
        </p>
      )}
    </div>
  )
}
