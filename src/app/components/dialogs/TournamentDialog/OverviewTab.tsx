/**
 * OverviewTab
 *
 * Tournament overview showing stats, current position, leaders podium,
 * and join/play actions.
 *
 * Production: rowGap 12, paddingBottom 12
 */
import { sx } from '@/shared/utils/sx'
import { formatAmount } from '@/app/utils/tournament/formatters'
import { StatBox, Button } from '@/app/components/ui'
import type { Tournament, LeaderboardEntry } from '@/app/types/tournament'
import { TOKENS, getPrizeForPosition } from './tournamentConstants'
import { TournamentLeaderCard } from './TournamentLeaderCard'

interface OverviewTabProps {
  tournament: Tournament
  leaderboard: LeaderboardEntry[]
  onJoin: () => void
  onPlayGame: () => void
}

/**
 * Renders the Overview Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function OverviewTab({ tournament, leaderboard, onJoin, onPlayGame }: OverviewTabProps) {
  const isRunning = tournament.status === 'RUNNING'
  const top3 = leaderboard.slice(0, 3)

  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'column',
        rowGap: '12px',
        paddingBottom: '12px',
      })}
    >
      {/* Stats Row - Using StatBox components */}
      <div
        style={sx({
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '4px',
        })}
      >
        <StatBox
          label='Total Entries:'
          value={tournament.totalJoins.toLocaleString()}
          valueColor='default'
          size='md'
          style={sx({ flex: 1 })}
        />
        <StatBox
          label='Prize Pool:'
          value={`SC ${formatAmount(tournament.prizePool.sc)}`}
          valueColor='green'
          size='md'
          style={sx({ flex: 1 })}
        />
      </div>

      {/* Current Position (if joined) */}
      {/* Production: currentPositionLabel fontSize 14, fontWeight 700, color subTextLight */}
      {/* currentPosition: width 100%, flexDirection row, justifyContent space-between, paddingX 12, paddingY 8, maxHeight 60, bg tagForeground, borderRadius 8 */}
      {tournament.joined && tournament.currentPlace !== null && (
        <div
          style={sx({
            display: 'flex',
            flexDirection: 'column',
          })}
        >
          <span
            style={sx({
              fontSize: '14px',
              fontWeight: 700,
              color: TOKENS.subTextLight,
              marginBottom: '8px',
            })}
          >
            Your Current Position
          </span>
          <div
            style={sx({
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingLeft: '12px',
              paddingRight: '12px',
              paddingTop: '8px',
              paddingBottom: '8px',
              maxHeight: '60px',
              backgroundColor: TOKENS.tagForeground,
              borderRadius: '8px',
            })}
          >
            <span
              style={sx({
                fontSize: '20px',
                lineHeight: '20px',
                fontWeight: 700,
                color: TOKENS.textOnStrong,
              })}
            >
              #{tournament.currentPlace}
            </span>
            <span
              style={sx({
                fontSize: '14px',
                fontWeight: 700,
                color: TOKENS.textOnStrong,
              })}
            >
              {tournament.currentScore.toLocaleString()} pts
            </span>
            <span
              style={sx({
                fontSize: '14px',
                fontWeight: 700,
                color: TOKENS.accentSecondary,
              })}
            >
              SC {formatAmount(getPrizeForPosition(tournament, tournament.currentPlace))}
            </span>
          </div>
        </div>
      )}

      {/* Tournament Leaders */}
      {/* Production TournamentLeaders: root width 100%, rowGap 8 */}
      {/* leaderTitle: fontSize 14, fontWeight 700, color subTextLight */}
      {/* leadersContainer: width 100%, flexDirection row, justifyContent center, alignItems flex-end, columnGap 6 */}
      <div
        style={sx({
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          rowGap: '8px',
        })}
      >
        <span
          style={sx({
            fontSize: '14px',
            fontWeight: 700,
            color: TOKENS.subTextLight,
          })}
        >
          Tournament Leaders
        </span>
        <div
          style={sx({
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'flex-end',
            columnGap: '6px',
          })}
        >
          {/* Display order: 2nd, 1st, 3rd (indices 1, 0, 2) */}
          {[1, 0, 2].map((displayIndex) => {
            const leader = top3[displayIndex]
            const rank = displayIndex + 1
            const isFirst = displayIndex === 0

            return (
              <TournamentLeaderCard
                key={`leader-${String(rank)}`}
                isFirst={isFirst}
                displayIndex={displayIndex}
                leader={leader}
                prize={getPrizeForPosition(tournament, rank)}
              />
            )
          })}
        </div>
      </div>

      {/* Join/Play Button */}
      {/* Production: button width auto, height 42, marginTop 0, marginBottom 12 */}
      {isRunning && !tournament.joined && (
        <Button data-testid='overview-tab-join' variant='action' size='md' fullWidth onClick={onJoin} className='mb-3'>
          Join Tournament
        </Button>
      )}

      {isRunning && tournament.joined && (
        <Button
          data-testid='overview-tab-play-game'
          variant='outline'
          size='md'
          fullWidth
          onClick={onPlayGame}
          className='mb-3'
        >
          Play Now
        </Button>
      )}
    </div>
  )
}
