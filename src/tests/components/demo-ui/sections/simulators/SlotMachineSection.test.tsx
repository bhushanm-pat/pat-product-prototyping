import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSlotMachineStore } from '@/app/stores/features/useSlotMachineStore'
import { SlotMachineSection } from '@/demo-ui/components/sections/SlotMachineSection'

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

describe('SlotMachineSection', () => {
  beforeEach(() => {
    useSlotMachineStore.setState({
      forcedOutcomeQueue: [],
      lastOutcome: null,
      winProbability: 50,
    })
  })

  it('exposes distinct forced-outcome queue controls', () => {
    render(<SlotMachineSection />)

    expect(screen.getByRole('button', { name: 'Slot Machine' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Slot machine status' })).toHaveTextContent('Empty')
    expect(screen.getByRole('group', { name: 'Slot forced outcomes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Queue 5 forced wins' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Queue 10 forced wins' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Queue 5 forced losses' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Queue 10 forced losses' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('slotmachine-queue-win-10'))
    expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(10)
    expect(screen.getByText('10 wins')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('slotmachine-queue-lose-5'))
    expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(15)
    expect(screen.getByText('10 wins, 5 losses')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('slot-machine-section-clear-queue'))
    expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(0)
    expect(screen.getByRole('status', { name: 'Slot machine status' })).toHaveTextContent('Empty')
  })

  it('applies win probability presets directly', () => {
    render(<SlotMachineSection />)

    expect(screen.getByRole('group', { name: 'Slot probability presets' })).toBeInTheDocument()
    expect(screen.getByTestId('slotmachine-probability-balanced')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('slotmachine-probability-always-win'))

    expect(useSlotMachineStore.getState().winProbability).toBe(100)
    expect(screen.getByTestId('slotmachine-probability-balanced')).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByTestId('slotmachine-probability-always-win')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('slotmachine-probability-always-lose'))

    expect(useSlotMachineStore.getState().winProbability).toBe(0)
    expect(screen.getByTestId('slotmachine-probability-always-lose')).toHaveAttribute('aria-pressed', 'true')
  })

  it('clamps invalid win probability at the store boundary so the control stays in range', () => {
    // Non-finite writes are rejected; the previous valid value is preserved.
    useSlotMachineStore.getState().setWinProbability(Number.NaN)
    expect(useSlotMachineStore.getState().winProbability).toBe(50)

    // Out-of-range writes clamp to [0, 100].
    useSlotMachineStore.getState().setWinProbability(-25)
    expect(useSlotMachineStore.getState().winProbability).toBe(0)

    render(<SlotMachineSection />)

    expect(screen.getByRole('spinbutton', { name: 'WIN PROBABILITY %' })).toHaveValue('0')
    expect(screen.getByTestId('slotmachine-probability-always-lose')).toHaveAttribute('aria-pressed', 'true')

    // High out-of-range value clamps to the upper bound and the matching preset activates.
    fireEvent.click(screen.getByTestId('slotmachine-probability-always-win'))
    expect(useSlotMachineStore.getState().winProbability).toBe(100)
    expect(screen.getByTestId('slotmachine-probability-always-win')).toHaveAttribute('aria-pressed', 'true')
  })

  it('does not mislabel unknown stale outcomes as losses', () => {
    useSlotMachineStore.setState({
      forcedOutcomeQueue: ['bonus' as never],
      lastOutcome: 'bonus' as never,
    })

    render(<SlotMachineSection />)

    const status = screen.getByRole('status', { name: 'Slot machine status' })
    expect(status).toHaveTextContent('Last SpinUnknown')
    expect(status).toHaveTextContent('QueueUnknown outcomes')
    expect(status).not.toHaveTextContent('Last SpinLoss')
    expect(screen.getByTestId('slot-machine-section-clear-queue')).not.toBeDisabled()
  })
})
