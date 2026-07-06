import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import type { Tournament } from '@/app/types/tournament'
import { TournamentWidget } from './TournamentWidget'

const mockUseActiveTournament = vi.fn<() => Tournament | null>()
const mockUseTournamentCountdown = vi.fn<(endDate: string) => string>()

vi.mock('@/app/stores/features/useTournamentStore', () => ({
  useActiveTournament: () => mockUseActiveTournament(),
}))

vi.mock('@/app/hooks/useTournamentCountdown', () => ({
  useTournamentCountdown: (endDate: string) => mockUseTournamentCountdown(endDate),
}))

const MotionWrapper = ({ children }: { children: React.ReactNode }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
)

const runningTournament: Tournament = {
  code: 'test-running-tournament',
  title: 'Test Running Tournament',
  icon: '/assets/images/tournaments/tile-header1.webp',
  startDate: '2025-01-01T00:00:00Z',
  endDate: '2025-01-02T00:00:00Z',
  status: 'RUNNING',
  joined: true,
  totalJoins: 1200,
  currentPlace: 3,
  currentScore: 9876,
  config: {
    minBetAmount: 0.1,
    maxAmountOfRounds: null,
    currency: 'SC',
  },
  prizes: [
    { startPosition: 1, endPosition: 1, scAmount: 100, gcAmount: 0 },
    { startPosition: 2, endPosition: 3, scAmount: 50, gcAmount: 0 },
    { startPosition: 4, endPosition: 10, scAmount: 10, gcAmount: 0 },
  ],
  prizePool: { sc: 1000, gc: 0, freeSpins: 0 },
  eligibleGameCodes: ['fruit-frenzy'],
}

describe('TournamentWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mockUseActiveTournament.mockReturnValue(runningTournament)
    mockUseTournamentCountdown.mockReturnValue('12:34')
  })

  it('renders the trophy visual element for the in-game tournament widget', () => {
    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    const trophyImages = screen.getAllByRole('presentation', { hidden: true })
    const trophy = trophyImages.find((img) => (img as HTMLImageElement).src.includes('leader-place1'))
    expect(trophy).toHaveAttribute('src', '/assets/images/tournaments/leader-place1.webp')
  })

  it('renders nothing when no active tournament exists', () => {
    mockUseActiveTournament.mockReturnValue(null)

    const { container } = render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(container.innerHTML).toBe('')
  })

  it('renders nothing when tournament status is not RUNNING', () => {
    mockUseActiveTournament.mockReturnValue({ ...runningTournament, status: 'ENDED' })

    const { container } = render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(container.innerHTML).toBe('')
  })

  it('displays the countdown timer from useTournamentCountdown', () => {
    mockUseTournamentCountdown.mockReturnValue('05:30:00')

    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(screen.getByText('05:30:00')).toBeInTheDocument()
  })

  it('shows tooltip on first visit (no localStorage key)', () => {
    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(screen.getByText('Tournament Active!')).toBeInTheDocument()
  })

  it('hides tooltip when localStorage indicates it was already shown', () => {
    localStorage.setItem('tournament_widget_tooltip_shown', 'true')

    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(screen.queryByText('Tournament Active!')).not.toBeInTheDocument()
  })

  it('calls onOpenDialog with tournament code when widget is clicked', () => {
    const onOpenDialog = vi.fn()
    localStorage.setItem('tournament_widget_tooltip_shown', 'true')

    render(
      <MotionWrapper>
        <TournamentWidget onOpenDialog={onOpenDialog} />
      </MotionWrapper>,
    )

    fireEvent.click(screen.getByRole('button'))
    expect(onOpenDialog).toHaveBeenCalledWith('test-running-tournament')
  })

  it('displays SC prize amount for the current position', () => {
    // currentPlace=3, which falls in prize range 2-3 → scAmount=50
    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    expect(screen.getByText(/SC 50$/)).toBeInTheDocument()
  })

  it('displays 0 prize when current position has no matching prize tier', () => {
    mockUseActiveTournament.mockReturnValue({
      ...runningTournament,
      currentPlace: 999,
    })

    render(
      <MotionWrapper>
        <TournamentWidget />
      </MotionWrapper>,
    )

    // Position 999 is outside all prize ranges — should show SC 0
    expect(screen.getByText(/SC 0$/)).toBeInTheDocument()
  })
})
