/**
 * LeaderboardTab
 *
 * Displays ranked leaderboard entries with scores and prizes.
 * Highlights the current user's row when they are participating.
 */
import { useMemo } from 'react'
import { sx } from '@/shared/utils/sx'
import { formatAmount } from '@/app/utils/tournament/formatters'
import type { Tournament, LeaderboardEntry } from '@/app/types/tournament'
import { TOKENS, getPrizeForPosition } from './tournamentConstants'

interface LeaderboardTabProps {
  tournament: Tournament
  leaderboard: LeaderboardEntry[]
}

/**
 * Renders the Leaderboard Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function LeaderboardTab({ tournament, leaderboard }: LeaderboardTabProps) {
  const displayLeaderboard = useMemo(() => {
    const currentPlace = tournament.currentPlace
    if (!tournament.joined || currentPlace === null) {
      return leaderboard
    }

    const userInLeaderboard = leaderboard.some((e) => e.isYou)
    if (userInLeaderboard) return leaderboard

    const userEntry: LeaderboardEntry = {
      rank: currentPlace,
      displayName: 'You',
      score: tournament.currentScore,
      isYou: true,
    }

    const adjustedLeaderboard = leaderboard.map((entry) =>
      entry.rank >= currentPlace ? { ...entry, rank: entry.rank + 1 } : entry,
    )

    return [...adjustedLeaderboard, userEntry].sort((a, b) => a.rank - b.rank)
  }, [leaderboard, tournament])

  return (
    <div style={sx({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
      {displayLeaderboard.map((entry) => (
        <div
          key={`${String(entry.rank)}-${entry.displayName}`}
          style={sx({
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            borderRadius: '8px',
            backgroundColor: entry.isYou ? TOKENS.userRowHighlight : TOKENS.tagForeground,
            border: entry.isYou ? `1px solid ${TOKENS.accentSecondary}` : 'none',
          })}
        >
          <div
            style={sx({
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              fontSize: '14px',
              fontWeight: 700,
              backgroundColor: TOKENS.modalBg,
              color: TOKENS.subTextLight,
            })}
          >
            {entry.rank}
          </div>
          <div style={sx({ flex: 1 })}>
            <span
              style={sx({
                fontSize: '14px',
                fontWeight: 700,
                color: entry.isYou ? TOKENS.accentSecondary : TOKENS.subTextLight,
              })}
            >
              {entry.displayName}
            </span>
          </div>
          <div style={sx({ textAlign: 'right' })}>
            <span
              style={sx({
                fontSize: '14px',
                fontWeight: 700,
                color: TOKENS.textOnStrong,
              })}
            >
              {entry.score.toLocaleString()} pts
            </span>
          </div>
          <div style={sx({ textAlign: 'right', minWidth: '60px' })}>
            <span
              style={sx({
                fontSize: '12px',
                fontWeight: 700,
                color: TOKENS.accentSecondary,
              })}
            >
              SC {formatAmount(getPrizeForPosition(tournament, entry.rank))}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
