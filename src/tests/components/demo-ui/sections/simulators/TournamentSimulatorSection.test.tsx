import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useTournamentStore } from '@/app/stores/features/useTournamentStore'
import { TournamentSimulatorSection } from '@/demo-ui/components/sections/tournament-simulator/TournamentSimulatorSection'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('TournamentSimulatorSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useTournamentStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('auto-selects the first tournament for immediate review actions', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('open-tournament-dialog-btn')).not.toBeDisabled()
    })

    const detailsSection = screen.getByTestId('tournament-details-section')
    expect(detailsSection).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Selected tournament status' })).toHaveTextContent(firstTournament.title)
    expect(within(detailsSection).getByText(firstTournament.title)).toBeInTheDocument()
  })

  it('numbers duplicate tournament row titles for selection clarity', () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')
    const duplicateTournament = {
      ...firstTournament,
      code: 'duplicate-power-play',
      currentPlace: null,
      currentScore: 0,
      joined: false,
    }

    useTournamentStore.setState({
      tournaments: new Map([
        [firstTournament.code, firstTournament],
        [duplicateTournament.code, duplicateTournament],
      ]),
    })

    render(<TournamentSimulatorSection />)

    expect(screen.getByText('24-Hour Power Play #1')).toBeInTheDocument()
    expect(screen.getByText('24-Hour Power Play #2')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select tournament 24-Hour Power Play #1, Open/ })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Select tournament 24-Hour Power Play #2, Open/ })).toBeInTheDocument()
  })

  it('creates a joined scored tournament state from one review action', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('tournament-preset-score-5k')).not.toBeDisabled()
    })

    fireEvent.click(screen.getByTestId('tournament-preset-score-5k'))

    const updatedTournament = useTournamentStore.getState().tournaments.get(firstTournament.code)
    expect(updatedTournament?.joined).toBe(true)
    expect(updatedTournament?.currentScore).toBe(5000)
    expect(useTournamentStore.getState().activeTournamentCode).toBe(firstTournament.code)
    expect(screen.getByTestId('tournament-details-section')).toHaveTextContent('5,000')
  })

  it('keeps the score preset stable when clicked repeatedly', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('tournament-preset-score-5k')).not.toBeDisabled()
    })

    fireEvent.click(screen.getByTestId('tournament-preset-score-5k'))
    fireEvent.click(screen.getByTestId('tournament-preset-score-5k'))

    expect(useTournamentStore.getState().tournaments.get(firstTournament.code)?.currentScore).toBe(5000)
  })

  it('labels tournament review presets and manual score controls', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('tournament-preset-join-active')).not.toBeDisabled()
    })

    expect(screen.getByRole('group', { name: 'Tournament review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('tournament-preset-join-active'))

    const scoreInput = screen.getByRole('spinbutton', { name: `Score to add for ${firstTournament.title}` })
    fireEvent.change(scoreInput, { target: { value: '250' } })
    fireEvent.click(screen.getByRole('button', { name: `Add score to ${firstTournament.title}` }))

    expect(useTournamentStore.getState().tournaments.get(firstTournament.code)?.currentScore).toBe(250)
  })

  it('disables manual score action when the entered score cannot change state', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('tournament-preset-join-active')).not.toBeDisabled()
    })

    fireEvent.click(screen.getByTestId('tournament-preset-join-active'))

    const scoreInput = screen.getByRole('spinbutton', { name: `Score to add for ${firstTournament.title}` })
    const addScoreButton = screen.getByRole('button', { name: `Add score to ${firstTournament.title}` })

    fireEvent.change(scoreInput, { target: { value: '0' } })

    expect(addScoreButton).toBeDisabled()

    fireEvent.change(scoreInput, { target: { value: '250' } })

    expect(addScoreButton).not.toBeDisabled()
  })

  it('keeps selected tournament context after closing the dialog', async () => {
    const secondTournament = Array.from(useTournamentStore.getState().tournaments.values())[1]
    if (secondTournament === undefined) throw new Error('Expected at least two seeded tournaments')

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getAllByTestId('status-table-tr')).toHaveLength(3)
    })

    const secondRow = screen.getAllByTestId('status-table-tr')[1]
    if (secondRow === undefined) throw new Error('Expected second tournament row')

    fireEvent.click(secondRow)

    expect(screen.getByRole('status', { name: 'Selected tournament status' })).toHaveTextContent(secondTournament.title)

    fireEvent.click(screen.getByTestId('open-tournament-dialog-btn'))

    await waitFor(() => {
      expect(screen.getByTestId('tournament-dialog-close-modal')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByTestId('tournament-dialog-close-modal'))

    expect(screen.getByRole('status', { name: 'Selected tournament status' })).toHaveTextContent(secondTournament.title)
    expect(secondRow).toHaveAttribute('aria-selected', 'true')
  })

  it('closes the tournament dialog when resetting all tournaments', async () => {
    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(screen.getByTestId('open-tournament-dialog-btn')).not.toBeDisabled()
    })

    fireEvent.click(screen.getByTestId('open-tournament-dialog-btn'))

    await waitFor(() => {
      expect(screen.getByTestId('tournament-dialog-close-modal')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByTestId('reset-tournaments-btn'))

    expect(screen.queryByTestId('tournament-dialog-close-modal')).not.toBeInTheDocument()
  })

  it('keeps reset available when tournament state is empty', async () => {
    useTournamentStore.setState({
      activeTournamentCode: 'stale-active-code',
      tournaments: new Map(),
    })

    render(<TournamentSimulatorSection />)

    expect(screen.getByText('No tournaments available')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('reset-tournaments-btn'))

    await waitFor(() => {
      expect(screen.getByTestId('open-tournament-dialog-btn')).not.toBeDisabled()
    })
    const restoredTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (restoredTournament === undefined) throw new Error('Expected reset to restore seeded tournament data')
    expect(screen.getByRole('status', { name: 'Selected tournament status' })).toHaveTextContent(
      restoredTournament.title,
    )
    expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
  })

  it('clears stale active tournament codes while seeded tournaments remain available', async () => {
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')
    useTournamentStore.setState({ activeTournamentCode: 'missing-tournament' })

    render(<TournamentSimulatorSection />)

    await waitFor(() => {
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })
    expect(screen.getByRole('status', { name: 'Selected tournament status' })).toHaveTextContent(firstTournament.title)
    expect(screen.queryByTestId('active-tournament-section')).not.toBeInTheDocument()
  })

  it('refreshes tournament row countdowns on the timer tick', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'))
    const firstTournament = Array.from(useTournamentStore.getState().tournaments.values())[0]
    if (firstTournament === undefined) throw new Error('Expected seeded tournament data')
    const tournaments = new Map(useTournamentStore.getState().tournaments)
    tournaments.set(firstTournament.code, {
      ...firstTournament,
      endDate: new Date(Date.now() + 1500).toISOString(),
    })
    useTournamentStore.setState({ tournaments })

    render(<TournamentSimulatorSection />)

    expect(screen.getByText('00:01')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(screen.getByText('00:00')).toBeInTheDocument()
  })
})
