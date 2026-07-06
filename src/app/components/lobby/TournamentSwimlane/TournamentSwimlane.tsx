/**
 * TournamentSwimlane Component
 *
 * Horizontal scrolling row of tournament cards in the lobby.
 * Shows active/running tournaments with join/open functionality.
 *
 * NATIVE REFERENCE: native/playfame-app/src/features/tournaments/components/TournamentsSwimlane
 * - Header: marginHorizontal: 12px, marginTop: 16px, marginBottom: 12px
 * - Title: fontSize: 20, fontWeight: 700, paddingLeft: 4px
 * - Info button: marginTop: 2px (uses InfoOutline icon)
 * - List: columnGap: 12px, paddingHorizontal: 16px, paddingVertical: 8px
 *
 * @param props - Component props
 * @param props.onOpenDialog - Callback when a tournament dialog should open
 *
 * @returns Swimlane component or null if no running tournaments
 *
 * @example
 * ```tsx
 * // In LobbyLayout
 * <TournamentSwimlane
 *   onOpenDialog={(code) => setDialogTournamentCode(code)}
 * />
 * ```
 */

import { useCallback } from 'react'
import { useRunningTournaments } from '@/app/stores/features/useTournamentStore'
import { TournamentCard } from './TournamentCard'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

/** Props for TournamentSwimlane component */
interface TournamentSwimlaneProps {
  /** Callback when tournament dialog should open */
  onOpenDialog: (tournamentCode: string) => void
}

/**
 * Info icon SVG component matching native InfoOutline
 */
function InfoIcon() {
  return (
    <svg
      width='18'
      height='18'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <circle cx='12' cy='12' r='10' />
      <path d='M12 16v-4' />
      <path d='M12 8h.01' />
    </svg>
  )
}

/**
 * Horizontal scrolling row of tournament cards.
 * Only renders when there are running tournaments.
 *
 * Matches native TournamentsSwimlane layout exactly.
 */
export function TournamentSwimlane({ onOpenDialog }: TournamentSwimlaneProps) {
  const tournaments = useRunningTournaments()
  const { ref: dragScrollRef } = useDragScroll()

  const handleOpenDialog = useCallback(
    (code: string) => {
      onOpenDialog(code)
    },
    [onOpenDialog],
  )

  // Don't render if no tournaments
  if (tournaments.length === 0) {
    return null
  }

  return (
    <section
      className='tournament-swimlane'
      style={sx({
        // Native: backgroundColor: theme.background (inherited from parent)
      })}
    >
      {/* Header - Native: marginHorizontal: 12, marginTop: 16, marginBottom: 12, columnGap: 12 */}
      <div
        className='flex items-center'
        style={sx({
          marginLeft: '12px',
          marginRight: '12px',
          marginTop: '16px',
          marginBottom: '12px',
          columnGap: '12px',
        })}
      >
        {/* Title - Native: fontSize: 20, fontWeight: 700, paddingLeft: 4 */}
        <h3
          style={sx({
            fontSize: '20px',
            fontWeight: 700,
            paddingLeft: '4px',
            color: 'var(--color-text-primary)',
          })}
        >
          Tournaments
        </h3>
        {/* Info Button - Native: marginTop: 2 */}
        <MotionEl.button
          type='button'
          className='flex items-center justify-center'
          style={sx({
            marginTop: '2px',
            color: 'var(--color-text-muted)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
          })}
          title='Tournament Info'
          aria-label='Tournament Info'
        >
          <InfoIcon />
        </MotionEl.button>
      </div>

      {/* Horizontal scroll container - Native: columnGap: 12, paddingHorizontal: 16, paddingVertical: 8 */}
      <div
        ref={dragScrollRef}
        className='flex overflow-x-auto overscroll-x-contain scrollbar-hide'
        style={sx({
          columnGap: '12px',
          paddingLeft: '16px',
          paddingRight: '16px',
          paddingTop: '8px',
          paddingBottom: '8px',
        })}
      >
        {tournaments.map((tournament) => (
          <TournamentCard key={tournament.code} tournament={tournament} onOpenDialog={handleOpenDialog} />
        ))}
      </div>
    </section>
  )
}
