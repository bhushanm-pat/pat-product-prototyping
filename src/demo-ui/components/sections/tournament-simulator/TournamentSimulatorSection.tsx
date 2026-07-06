/**
 * TournamentSimulatorSection Component
 *
 * Main container for the tournament simulator editor.
 * Lists active tournaments with controls for testing the tournament flow.
 *
 * Features:
 * - Tournament list with status and time remaining
 * - Join/activate tournaments
 * - Manual score controls for testing
 * - End tournament simulation
 *
 * @example
 * ```tsx
 * // In EditorRightPanel tabs
 * <TournamentSimulatorSection />
 * ```
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { Section } from '../Section'
import { StatusTable, StatusRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import { Button } from '@/demo-ui/components/ui/Button'
import { Input } from '@/demo-ui/components/ui/forms/Input'
import {
  useTournamentsList,
  useTournamentActions,
  useActiveTournament,
  useTournamentStore,
} from '@/app/stores/features/useTournamentStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import type { Tournament } from '@/app/types/tournament'
import { TournamentDialog } from '@/app/components/dialogs/TournamentDialog'
import { TOURNAMENT_COLUMNS, buildTournamentRows, getScorePresetDelta } from './tournamentSimulatorModel'

/**
 * Renders the Tournament Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TournamentSimulatorSection: React.FC = () => {
  const tournaments = useTournamentsList()
  const activeTournament = useActiveTournament()
  const activeTournamentCode = useTournamentStore((state) => state.activeTournamentCode)
  const { joinTournament, setActiveTournament, addScore, endTournament, reset } = useTournamentActions()

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTournamentCode, setSelectedTournamentCode] = useState<string | null>(null)

  // Score input state
  const [scoreToAdd, setScoreToAdd] = useState(100)

  const { nowMs: now } = useCurrentTime({ intervalMs: 1000 })

  const hasTournaments = tournaments.length > 0
  const canAddScore = Number.isFinite(scoreToAdd) && scoreToAdd > 0

  useEffect(() => {
    if (activeTournamentCode && activeTournament === null) {
      setActiveTournament(null)
    }
  }, [activeTournament, activeTournamentCode, setActiveTournament])

  useEffect(() => {
    if (!hasTournaments) {
      if (selectedTournamentCode !== null) {
        setSelectedTournamentCode(null)
      }
      return
    }

    if (
      selectedTournamentCode !== null &&
      tournaments.some((tournament) => tournament.code === selectedTournamentCode)
    ) {
      return
    }

    setSelectedTournamentCode(tournaments[0]?.code ?? null)
  }, [hasTournaments, selectedTournamentCode, tournaments])

  /** Handle opening the tournament dialog */
  const handleOpenDialog = useCallback((code: string) => {
    setSelectedTournamentCode(code)
    setIsDialogOpen(true)
  }, [])

  /** Handle closing the dialog */
  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false)
  }, [])

  /** Handle selecting a tournament row */
  const handleSelectTournament = useCallback((code: string) => {
    setSelectedTournamentCode(code)
  }, [])

  /** Handle joining the selected tournament */
  const handleJoin = useCallback(() => {
    if (selectedTournamentCode) {
      joinTournament(selectedTournamentCode)
    }
  }, [joinTournament, selectedTournamentCode])

  /** Handle setting as active tournament */
  const handleSetActive = useCallback(() => {
    if (selectedTournamentCode) {
      setActiveTournament(selectedTournamentCode)
    }
  }, [setActiveTournament, selectedTournamentCode])

  /** Handle adding score */
  const handleAddScore = useCallback(() => {
    if (selectedTournamentCode) {
      addScore(selectedTournamentCode, scoreToAdd)
    }
  }, [addScore, selectedTournamentCode, scoreToAdd])

  /** Handle quick join/active state setup */
  const handleJoinAndActivate = useCallback(() => {
    if (!selectedTournamentCode) return
    joinTournament(selectedTournamentCode)
    setActiveTournament(selectedTournamentCode)
  }, [joinTournament, selectedTournamentCode, setActiveTournament])

  /** Handle quick scored-state setup */
  const handleScorePreset = useCallback(() => {
    if (!selectedTournamentCode) return
    const currentTournament = tournaments.find((tournament) => tournament.code === selectedTournamentCode)
    const scoreDelta = getScorePresetDelta(currentTournament)
    joinTournament(selectedTournamentCode)
    setActiveTournament(selectedTournamentCode)
    addScore(selectedTournamentCode, scoreDelta)
  }, [addScore, joinTournament, selectedTournamentCode, setActiveTournament, tournaments])

  /** Handle ending the tournament */
  const handleEndTournament = useCallback(() => {
    if (selectedTournamentCode) {
      endTournament(selectedTournamentCode)
    }
  }, [endTournament, selectedTournamentCode])

  const handleResetTournaments = useCallback(() => {
    setIsDialogOpen(false)
    setSelectedTournamentCode(null)
    setScoreToAdd(100)
    reset()
  }, [reset])

  /** Build table rows from tournaments */
  const tableRows = useMemo(
    () =>
      buildTournamentRows({
        activeTournament,
        now,
        onSelectTournament: handleSelectTournament,
        selectedTournamentCode,
        tournaments,
      }),
    [activeTournament, handleSelectTournament, now, selectedTournamentCode, tournaments],
  )

  /** Get selected tournament data */
  const selectedTournament: Tournament | undefined = useMemo(() => {
    if (!selectedTournamentCode) return undefined
    return tournaments.find((t) => t.code === selectedTournamentCode)
  }, [tournaments, selectedTournamentCode])

  return (
    <div className='space-y-0'>
      {/* Tournament List */}
      <Section title={`Tournaments (${String(tournaments.length)})`} defaultOpen data-testid='tournament-list-section'>
        {!hasTournaments ? (
          <div className='space-y-3'>
            <p className='text-xs text-text-tertiary italic'>No tournaments available</p>
            <Button
              variant='secondary'
              size='sm'
              className='w-full'
              onClick={handleResetTournaments}
              data-testid='reset-tournaments-btn'
            >
              Reset All Tournaments
            </Button>
          </div>
        ) : (
          <>
            <StatusTable columns={TOURNAMENT_COLUMNS} rows={tableRows} />

            {/* Quick Actions */}
            <div className='mt-3 space-y-2'>
              <Button
                variant='primary'
                size='sm'
                className='w-full'
                onClick={() => {
                  if (selectedTournamentCode) {
                    handleOpenDialog(selectedTournamentCode)
                  }
                }}
                disabled={!selectedTournamentCode}
                data-testid='open-tournament-dialog-btn'
              >
                {selectedTournamentCode ? 'Open Tournament Dialog' : 'Select a Tournament'}
              </Button>

              <Button
                variant='secondary'
                size='sm'
                className='w-full'
                onClick={handleResetTournaments}
                data-testid='reset-tournaments-btn'
              >
                Reset All Tournaments
              </Button>
            </div>
          </>
        )}
      </Section>

      {/* Selected Tournament Details */}
      {selectedTournament && (
        <Section title='Selected Tournament' defaultOpen data-testid='tournament-details-section'>
          <div className='space-y-3'>
            {/* Tournament Info */}
            <div aria-label='Selected tournament status' className='space-y-1' role='status'>
              <StatusRow label='Title' value={selectedTournament.title} />
              <StatusRow label='Status' value={selectedTournament.status} />
              <StatusRow label='Joined' value={selectedTournament.joined ? 'Yes' : 'No'} />
              {selectedTournament.joined && (
                <>
                  <StatusRow label='Score' value={selectedTournament.currentScore.toLocaleString()} />
                  <StatusRow label='Position' value={`#${String(selectedTournament.currentPlace)}`} />
                </>
              )}
              <StatusRow label='Players' value={selectedTournament.totalJoins.toLocaleString()} />
              <StatusRow label='Active' value={activeTournament?.code === selectedTournament.code ? 'Yes' : 'No'} />
            </div>

            {/* Actions */}
            <div className='space-y-2 pt-2 border-t border-border-subtle'>
              <div className='space-y-2'>
                <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>
                  Review Actions
                </div>
                <div aria-label='Tournament review presets' className='grid grid-cols-2 gap-2' role='group'>
                  <Button
                    data-testid='tournament-preset-join-active'
                    disabled={selectedTournament.status !== 'RUNNING'}
                    onClick={handleJoinAndActivate}
                    size='sm'
                    variant='secondary'
                  >
                    Join + Set Active
                  </Button>
                  <Button
                    data-testid='tournament-preset-score-5k'
                    disabled={selectedTournament.status !== 'RUNNING'}
                    onClick={handleScorePreset}
                    size='sm'
                    variant='secondary'
                  >
                    Join + Score 5K
                  </Button>
                  <Button
                    data-testid='tournament-preset-end-now'
                    disabled={selectedTournament.status === 'ENDED'}
                    onClick={handleEndTournament}
                    size='sm'
                    variant='danger'
                  >
                    End Now
                  </Button>
                </div>
              </div>

              {!selectedTournament.joined && selectedTournament.status === 'RUNNING' && (
                <Button
                  variant='primary'
                  size='sm'
                  className='w-full'
                  onClick={handleJoin}
                  data-testid='join-tournament-btn'
                >
                  Join Tournament
                </Button>
              )}

              {selectedTournament.joined && selectedTournament.status === 'RUNNING' && (
                <>
                  {activeTournament?.code !== selectedTournament.code && (
                    <Button
                      variant='secondary'
                      size='sm'
                      className='w-full'
                      onClick={handleSetActive}
                      data-testid='set-active-tournament-btn'
                    >
                      Set as Active
                    </Button>
                  )}

                  {/* Score Controls */}
                  <div className='flex gap-2 items-center'>
                    <Input
                      aria-label={`Score to add for ${selectedTournament.title}`}
                      type='number'
                      value={scoreToAdd}
                      onChange={(e) => {
                        setScoreToAdd(Number(e.target.value))
                      }}
                      containerClassName='flex-1'
                      className='text-xs py-1'
                      min={0}
                      step={50}
                    />
                    <Button
                      ariaLabel={`Add score to ${selectedTournament.title}`}
                      variant='secondary'
                      size='sm'
                      onClick={handleAddScore}
                      disabled={!canAddScore}
                      data-testid='add-score-btn'
                    >
                      Add Score
                    </Button>
                  </div>

                  <Button
                    variant='danger'
                    size='sm'
                    className='w-full'
                    onClick={handleEndTournament}
                    data-testid='end-tournament-btn'
                  >
                    End Tournament
                  </Button>
                </>
              )}
            </div>
          </div>
        </Section>
      )}

      {/* Active Tournament Status */}
      {activeTournament && (
        <Section title='Active Tournament' defaultOpen={false} data-testid='active-tournament-section'>
          <div className='space-y-1'>
            <StatusRow label='Name' value={activeTournament.title} />
            <StatusRow label='Score' value={activeTournament.currentScore.toLocaleString()} />
            <StatusRow label='Position' value={`#${String(activeTournament.currentPlace)}`} />
            <p className='text-[10px] text-text-tertiary mt-2 italic'>
              Spins in the slot machine will add to this tournament&apos;s score.
            </p>
          </div>
        </Section>
      )}

      {/* Tournament Dialog */}
      {isDialogOpen && selectedTournamentCode && (
        <TournamentDialog tournamentCode={selectedTournamentCode} isOpen={isDialogOpen} onClose={handleCloseDialog} />
      )}
    </div>
  )
}
