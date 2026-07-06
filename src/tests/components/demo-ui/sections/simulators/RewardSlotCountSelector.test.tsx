import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RewardSlotCountSelector } from '@/demo-ui/components/sections/chainoffer-simulator/RewardSlotCountSelector'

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

describe('RewardSlotCountSelector', () => {
  it('exposes reward slot counts as a named radio group', () => {
    const handleChange = vi.fn()

    render(
      <RewardSlotCountSelector availableSlotCounts={['2', '3', '4']} onSlotCountChange={handleChange} slotCount={3} />,
    )

    expect(screen.getByRole('radiogroup', { name: 'Reward slot count' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '3' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(screen.getByRole('radio', { name: '4' }))

    expect(handleChange).toHaveBeenCalledWith(4)
  })

  it('does not render when the loaded theme has no slot-count options', () => {
    const { container } = render(
      <RewardSlotCountSelector availableSlotCounts={[]} onSlotCountChange={vi.fn()} slotCount={0} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('falls back when the current slot count is unavailable', async () => {
    const handleChange = vi.fn()

    render(
      <RewardSlotCountSelector availableSlotCounts={['2', '3', '4']} onSlotCountChange={handleChange} slotCount={9} />,
    )

    expect(screen.getByText('Reward Slots: 2')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true')

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(2)
    })
  })

  it('does not publish fallback slot counts while disabled', () => {
    const handleChange = vi.fn()

    render(
      <RewardSlotCountSelector
        availableSlotCounts={['2', '3', '4']}
        disabled
        onSlotCountChange={handleChange}
        slotCount={9}
      />,
    )

    expect(screen.getByRole('radio', { name: '2' })).toBeDisabled()
    expect(handleChange).not.toHaveBeenCalled()
  })
})
