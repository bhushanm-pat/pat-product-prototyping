import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { VisualStyleSelector } from '@/demo-ui/components/sections/chainoffer-simulator/VisualStyleSelector'
import { useFigmaChainOfferDisplayStore } from '@/app/stores/offers/useFigmaChainOfferDisplayStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

describe('VisualStyleSelector', () => {
  beforeEach(() => {
    useFigmaChainOfferDisplayStore.setState({
      themeMode: 'dynamic',
      showForeground: true,
      showRewards: true,
      slotCount: 2,
      rerollTrigger: 0,
      hasForeground: true,
      hasRewardData: true,
      availableSlotCounts: ['2', '3'],
    })
  })

  it('disables dynamic figma controls with the parent selector', () => {
    render(<VisualStyleSelector disabled onStyleChange={vi.fn()} style='figma-dynamic' />)

    expect(screen.getByRole('switch', { name: 'Show Foreground' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Show Rewards' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: '2' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reroll Rewards' })).toBeDisabled()
  })
})
