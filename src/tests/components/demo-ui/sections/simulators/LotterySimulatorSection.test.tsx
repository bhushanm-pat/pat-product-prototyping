import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LotterySimulatorSection } from '@/demo-ui/components/sections/LotterySimulatorSection'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'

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

describe('LotterySimulatorSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useLotteryStore.getState().reset()
  })

  afterEach(() => {
    useLotteryStore.getState().cleanup()
    localStorage.clear()
  })

  it('shows tokenized status and toggles preview pressed state without checkmark copy', () => {
    render(<LotterySimulatorSection />)

    expect(screen.getByRole('status', { name: 'Lottery simulator status' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Lottery dialog preview' })).toBeInTheDocument()
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('State')
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Tickets')

    const activePreview = screen.getByTestId('lottery-sim-preview-active')
    expect(activePreview).toHaveAccessibleName('Active')
    expect(activePreview).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(activePreview)

    expect(activePreview).toHaveAccessibleName('Active')
    expect(activePreview).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('✓ Active')).not.toBeInTheDocument()

    fireEvent.click(activePreview)
    expect(activePreview).toHaveAttribute('aria-pressed', 'false')
  })

  it('marks the selected rig outcome and mirrors it in status', () => {
    render(<LotterySimulatorSection />)

    expect(screen.getByRole('group', { name: 'Lottery rig outcome' })).toBeInTheDocument()

    const winSecond = screen.getByTestId('lottery-sim-win-2nd')
    const random = screen.getByTestId('lottery-sim-random')
    const lose = screen.getByTestId('lottery-sim-lose')

    expect(random).toHaveAttribute('aria-pressed', 'true')
    expect(winSecond).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(winSecond)

    expect(useLotteryStore.getState().forceWinPosition).toBe(2)
    expect(useLotteryStore.getState().forceLose).toBe(false)
    expect(random).toHaveAttribute('aria-pressed', 'false')
    expect(winSecond).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Win 2')

    fireEvent.click(lose)

    expect(useLotteryStore.getState().forceWinPosition).toBeNull()
    expect(useLotteryStore.getState().forceLose).toBe(true)
    expect(winSecond).toHaveAttribute('aria-pressed', 'false')
    expect(lose).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Lose')

    fireEvent.click(random)

    expect(useLotteryStore.getState().forceWinPosition).toBeNull()
    expect(useLotteryStore.getState().forceLose).toBe(false)
    expect(random).toHaveAttribute('aria-pressed', 'true')
    expect(lose).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Random')
  })

  it('clears stale preview pressed state when rigging an outcome', () => {
    render(<LotterySimulatorSection />)

    const winPreview = screen.getByTestId('lottery-sim-preview-win')
    const lose = screen.getByTestId('lottery-sim-lose')

    fireEvent.click(winPreview)

    expect(winPreview).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(lose)

    expect(winPreview).toHaveAttribute('aria-pressed', 'false')
    expect(lose).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Lose')
  })

  it('disables clear tickets while the ticket balance is already empty', () => {
    render(<LotterySimulatorSection />)

    const clearTickets = screen.getByTestId('lottery-simulator-section-reset-tickets')
    expect(clearTickets).toBeDisabled()

    fireEvent.click(screen.getByTestId('lottery-simulator-section-earn-tickets'))

    expect(clearTickets).not.toBeDisabled()

    fireEvent.click(clearTickets)

    expect(clearTickets).toBeDisabled()
    expect(screen.getByTestId('lottery-simulator-status')).toHaveTextContent('Tickets0')
  })

  it('clears local preview state when resetting the lottery system', () => {
    render(<LotterySimulatorSection />)

    const winPreview = screen.getByTestId('lottery-sim-preview-win')
    fireEvent.click(winPreview)
    expect(winPreview).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('lottery-simulator-section-reset'))
    act(() => {
      useLotteryStore.getState().openDialog()
    })

    expect(winPreview).toHaveAttribute('aria-pressed', 'false')
  })

  it('clears local preview state when the lottery dialog closes outside the demo controls', () => {
    render(<LotterySimulatorSection />)

    const winPreview = screen.getByTestId('lottery-sim-preview-win')
    fireEvent.click(winPreview)
    expect(winPreview).toHaveAttribute('aria-pressed', 'true')

    act(() => {
      useLotteryStore.getState().closeDialog()
    })
    expect(winPreview).toHaveAttribute('aria-pressed', 'false')

    act(() => {
      useLotteryStore.getState().openDialog()
    })
    expect(winPreview).toHaveAttribute('aria-pressed', 'false')
  })
})
