/**
 * TournamentDialog Component
 *
 * Full-screen dialog showing tournament details with tabs for
 * Overview, Prizes/Leaderboard, and Games.
 *
 * PRODUCTION REFERENCE:
 * - native/playfame-app/src/features/tournaments/modals/TournamentModal/index.tsx
 * - native/playfame-app/src/features/tournaments/modals/TournamentModal/styles.ts
 * - native/playfame-app/src/features/tournaments/modals/TournamentModal/Overview/styles.ts
 * - native/playfame-app/src/features/tournaments/components/TournamentLeader/styles.ts
 * - native/playfame-app/src/features/tournaments/components/TournamentLeaders/styles.ts
 *
 * Production layout notes:
 * - Modal card: width 90%, height 70%, tournament modal background token
 * - Header: themed bottom border/background, borderRadius 16 16 0 0
 * - Image: maxHeight 130px
 * - Timer: top -14px from image bottom (positioned over dividing line)
 * - Content: gap 8, paddingBottom 12, paddingX 12, paddingTop 16
 * - Limits in modal: fontSize 12, lineHeight 12
 * - Title: fontSize 16
 * - Slider: themed modal background, paddingTop 20, paddingBottom 12
 * - Slider tabs: active background/text tokens, inactive text subTextLight
 */
import { useState, useCallback, useEffect } from 'react'
import { Modal } from '@/app/components/ui'
import { useLeaderboard, useTournamentActions, useTournamentByCode } from '@/app/stores/features/useTournamentStore'
import { useTournamentCountdown } from '@/app/hooks/useTournamentCountdown'
import { type TabId } from './tournamentConstants'
import { OverviewTab } from './OverviewTab'
import { LeaderboardTab } from './LeaderboardTab'
import { GamesTab } from './GamesTab'
import { TournamentDialogChrome } from './TournamentDialogChrome'
import {
  getTournamentDefaultGameCode,
  getTournamentStatusText,
  getTournamentStatusTone,
} from '@/app/utils/tournament/display'

interface TournamentDialogProps {
  isOpen: boolean
  onClose: () => void
  tournamentCode: string | null
  /** Optional callback when user clicks "Play Now". If not provided, just closes the dialog. */
  onPlayGame?: (gameCode: string) => void
}

/**
 * Renders the Tournament Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TournamentDialog({ isOpen, onClose, tournamentCode, onPlayGame }: TournamentDialogProps) {
  const tournament = useTournamentByCode(tournamentCode)
  const leaderboard = useLeaderboard()
  const { joinTournament, setActiveTournament } = useTournamentActions()

  const [activeTab, setActiveTab] = useState<TabId>('overview')

  // Reset activeTab to overview when dialog opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab('overview')
    }
  }, [isOpen])

  const handleJoin = useCallback(() => {
    if (!tournamentCode) return
    joinTournament(tournamentCode)
    setActiveTournament(tournamentCode)
  }, [joinTournament, setActiveTournament, tournamentCode])

  const handlePlayGame = useCallback(() => {
    if (!tournament) return
    setActiveTournament(tournament.code)
    const gameCode = getTournamentDefaultGameCode(tournament)
    onClose()
    onPlayGame?.(gameCode)
  }, [tournament, setActiveTournament, onClose, onPlayGame])

  const timeRemaining = useTournamentCountdown(tournament?.endDate ?? '')

  if (!tournament) return null

  const isRunning = tournament.status === 'RUNNING'
  const statusType = getTournamentStatusTone(tournament.status)
  const statusText = getTournamentStatusText(tournament)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='p-0 flex flex-col h-full'>
        <TournamentDialogChrome
          activeTab={activeTab}
          isRunning={isRunning}
          onClose={onClose}
          onTabChange={setActiveTab}
          statusText={statusText}
          statusType={statusType}
          timeRemaining={timeRemaining}
          tournament={tournament}
        >
          {activeTab === 'overview' && (
            <OverviewTab
              tournament={tournament}
              leaderboard={leaderboard}
              onJoin={handleJoin}
              onPlayGame={handlePlayGame}
            />
          )}
          {activeTab === 'leaderboard' && <LeaderboardTab tournament={tournament} leaderboard={leaderboard} />}
          {activeTab === 'games' && <GamesTab tournament={tournament} onPlayGame={handlePlayGame} />}
        </TournamentDialogChrome>
      </Modal.Content>
    </Modal>
  )
}
