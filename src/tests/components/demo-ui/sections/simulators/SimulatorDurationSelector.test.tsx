import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DurationSelector as QuestlineDurationSelector } from '@/demo-ui/components/sections/questline-simulator/DurationSelector'
import { DurationSelector as RandomRewardDurationSelector } from '@/demo-ui/components/sections/randomreward-simulator/DurationSelector'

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

function optionValues(): string[] {
  return screen.getAllByRole('option').map((option) => (option as HTMLOptionElement).value)
}

describe('simulator duration selectors', () => {
  it('uses questline duration options from the questline simulator', () => {
    render(<QuestlineDurationSelector duration={5} onDurationChange={vi.fn()} />)

    expect(optionValues()).toEqual(['0.5', '5', '1440', '4320'])
  })

  it('falls back from random reward 30s duration to the first validator-safe option', async () => {
    const handleDurationChange = vi.fn()

    render(<RandomRewardDurationSelector duration={0.5} onDurationChange={handleDurationChange} />)

    expect(optionValues()).toEqual(['5', '60', '1440', '4320', '10080'])
    expect(screen.getByLabelText('Duration')).toHaveValue('5')

    await waitFor(() => {
      expect(handleDurationChange).toHaveBeenCalledWith(5)
    })
  })
})
