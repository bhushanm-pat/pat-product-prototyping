/**
 * TournamentLeaderCard
 *
 * Podium card showing a tournament leader's rank, name, prize, and score.
 *
 * Production TournamentLeader component
 * leaderCard: alignItems center, flex 1, bg tagForeground, borderRadius 10,
 *   paddingVertical 12, paddingTop 26, paddingX 4, maxWidth 33.33%, minHeight 160, rowGap 8
 * leaderCardHighlighted: minHeight 180, borderWidth 2, highlighted leader token,
 *   highlighted leader shadow token, radius 6 opacity 0.6
 * place: position absolute, top -12, width 44, height 50
 * placeFirst: top -12, width 50, height 53
 * leaderName: fontSize 14, fontWeight 700, paddingTop 20
 * moneyStack: height 40, width 60
 * moneyStackFirst: height 48, width 66
 * value: fontSize 14, fontWeight 700, color text, textTransform uppercase
 * scValue: accent secondary token
 * pointsValue: leader points token, textTransform lowercase
 */
import { sx } from '@/shared/utils/sx'
import { formatAmount } from '@/app/utils/tournament/formatters'
import type { LeaderboardEntry } from '@/app/types/tournament'
import { TOKENS, LEADER_PLACE_IMAGES, LEADER_PRICE_IMAGES } from './tournamentConstants'

interface TournamentLeaderCardProps {
  isFirst: boolean
  displayIndex: number
  leader?: LeaderboardEntry
  prize: number
}

/**
 * Renders the Tournament Leader Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TournamentLeaderCard({ isFirst, displayIndex, leader, prize }: TournamentLeaderCardProps) {
  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        flex: 1,
        backgroundColor: TOKENS.tagForeground,
        borderRadius: '10px',
        paddingTop: '26px',
        paddingBottom: '12px',
        paddingLeft: '4px',
        paddingRight: '4px',
        position: 'relative',
        maxWidth: '33.33%',
        height: 'auto',
        minHeight: isFirst ? '180px' : '160px',
        rowGap: '8px',
        ...(isFirst
          ? {
              borderWidth: '2px',
              borderStyle: 'solid',
              borderColor: TOKENS.leaderHighlighted,
              boxShadow: `0 0 6px ${TOKENS.leaderShadow}`,
            }
          : {}),
      })}
    >
      {/* Place image */}
      <img
        src={LEADER_PLACE_IMAGES[displayIndex]}
        alt={`Place ${String(displayIndex + 1)}`}
        style={sx({
          position: 'absolute',
          top: '-12px',
          width: isFirst ? '50px' : '44px',
          height: isFirst ? '53px' : '50px',
          objectFit: 'contain',
        })}
      />

      {/* Leader name */}
      <span
        style={sx({
          fontSize: '14px',
          fontWeight: 700,
          paddingTop: '20px',
          color: TOKENS.textOnStrong,
          textAlign: 'center',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
        })}
      >
        {leader?.displayName ?? '-'}
      </span>

      {/* Money stack image */}
      <img
        src={LEADER_PRICE_IMAGES[displayIndex]}
        alt='Prize'
        style={sx({
          height: isFirst ? '48px' : '40px',
          width: isFirst ? '66px' : '60px',
          objectFit: 'contain',
        })}
      />

      {/* Values container */}
      <div
        style={sx({
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          rowGap: '4px',
        })}
      >
        {/* SC Amount */}
        <span
          style={sx({
            fontSize: '14px',
            fontWeight: 700,
            color: TOKENS.accentSecondary,
            textTransform: 'uppercase',
          })}
        >
          SC {formatAmount(prize)}
        </span>

        {/* Points */}
        <span
          style={sx({
            fontSize: '14px',
            fontWeight: 700,
            color: TOKENS.leaderPoints,
            textTransform: 'lowercase',
          })}
        >
          {leader?.score != null && leader.score > 0 ? `${leader.score.toLocaleString()} pt` : '-'}
        </span>
      </div>
    </div>
  )
}
