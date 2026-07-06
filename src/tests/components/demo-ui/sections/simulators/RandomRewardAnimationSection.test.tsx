import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_REVEAL_DELAY_MS,
  DEFAULT_SPIN_DURATION_MS,
  useRandomRewardAnimationStore,
} from '@/app/stores/features/useRandomRewardAnimationStore'
import { RandomRewardAnimationSection } from '@/demo-ui/components/sections/RandomRewardAnimationSection'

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

describe('RandomRewardAnimationSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useRandomRewardAnimationStore.setState({
      revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
      showSpinAnimation: false,
      spinDurationMs: DEFAULT_SPIN_DURATION_MS,
    })
  })

  it('lets reviewers enable wheel spin timing defaults from the section', () => {
    render(<RandomRewardAnimationSection />)
    fireEvent.click(screen.getByTestId('random-reward-animation-section-toggle'))

    const spinToggle = screen.getByRole('switch', { name: 'Wheel Spin Animation' })
    expect(spinToggle).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(spinToggle)

    expect(useRandomRewardAnimationStore.getState().showSpinAnimation).toBe(true)
    expect(spinToggle).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Total: 3.2s')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('random-reward-animation-section-reset-to-defaults'))

    expect(useRandomRewardAnimationStore.getState().showSpinAnimation).toBe(false)
  })

  it('jumps between common timing presets without manual slider setup', () => {
    render(<RandomRewardAnimationSection />)
    fireEvent.click(screen.getByTestId('random-reward-animation-section-toggle'))

    expect(screen.getByRole('group', { name: 'Random reward timing presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('random-reward-animation-preset-quick'))

    expect(useRandomRewardAnimationStore.getState()).toMatchObject({
      showSpinAnimation: true,
      spinDurationMs: 1800,
      revealDelayMs: 100,
    })
    expect(screen.getByText('Total: 1.9s')).toBeInTheDocument()
    expect(screen.getByTestId('random-reward-animation-preset-quick')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('random-reward-animation-preset-cinematic'))

    expect(useRandomRewardAnimationStore.getState()).toMatchObject({
      showSpinAnimation: true,
      spinDurationMs: 4500,
      revealDelayMs: 500,
    })
    expect(screen.getByText('Total: 5.0s')).toBeInTheDocument()
    expect(screen.getByTestId('random-reward-animation-preset-cinematic')).toHaveAttribute('aria-pressed', 'true')
  })

  it('sanitizes stale persisted timing values when state rehydrates', async () => {
    localStorage.setItem(
      'random-reward-animation-storage',
      JSON.stringify({
        state: { revealDelayMs: -500, showSpinAnimation: true, spinDurationMs: Number.NaN },
        version: 0,
      }),
    )

    await useRandomRewardAnimationStore.persist.rehydrate()

    // The persist merge clamps out-of-range timings and falls back for non-finite values.
    expect(useRandomRewardAnimationStore.getState()).toMatchObject({
      revealDelayMs: 0,
      spinDurationMs: DEFAULT_SPIN_DURATION_MS,
      showSpinAnimation: true,
    })

    render(<RandomRewardAnimationSection />)
    fireEvent.click(screen.getByTestId('random-reward-animation-section-toggle'))

    expect(screen.getByText('Total: 3.0s')).toBeInTheDocument()
  })

  it('sanitizes non-boolean persisted spin-enabled values when state rehydrates', async () => {
    localStorage.setItem(
      'random-reward-animation-storage',
      JSON.stringify({
        state: {
          revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
          showSpinAnimation: 'enabled',
          spinDurationMs: DEFAULT_SPIN_DURATION_MS,
        },
        version: 0,
      }),
    )

    await useRandomRewardAnimationStore.persist.rehydrate()

    // A non-boolean persisted flag coerces to false through the merge.
    expect(useRandomRewardAnimationStore.getState().showSpinAnimation).toBe(false)

    render(<RandomRewardAnimationSection />)
    fireEvent.click(screen.getByTestId('random-reward-animation-section-toggle'))

    expect(screen.getByRole('switch', { name: 'Wheel Spin Animation' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.queryByText('Total: 3.2s')).not.toBeInTheDocument()
    expect(screen.getByTestId('random-reward-animation-preset-off')).toHaveAttribute('aria-pressed', 'true')
  })
})
