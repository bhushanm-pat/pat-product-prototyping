import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it, vi } from 'vitest'

import type { WheelReward } from '@/app/types/shopNew'

import { MBChestReveal } from './MBChestReveal'

const REWARDS: WheelReward[] = [
  { type: 'gc', amount: 250_000, label: '+250,000 Gold Coins', probability: 0.5, color: 'oklch(91% 0.17 99)' },
  { type: 'sc', amount: 5, label: '+5 Free Sweepstake Coins', probability: 0.3, color: 'oklch(80% 0.19 131)' },
  { type: 'spins', amount: 10, label: '+10 Free SC Spins', probability: 0.2, color: 'oklch(70% 0.14 185)' },
]

function renderChest(overrides: Partial<Parameters<typeof MBChestReveal>[0]> = {}) {
  const onComplete = vi.fn()
  const onClose = vi.fn()
  render(
    <LazyMotion features={domAnimation}>
      <MBChestReveal rewards={REWARDS} onComplete={onComplete} onClose={onClose} {...overrides} />
    </LazyMotion>,
  )
  return { onComplete, onClose }
}

describe('MBChestReveal', () => {
  it('discloses every possible prize before the chest is opened', () => {
    renderChest()

    expect(screen.getByText('One of these is inside:')).toBeInTheDocument()
    const pool = screen.getByTestId('mb-chest-contents')
    for (const reward of REWARDS) {
      expect(pool).toHaveTextContent(reward.label)
    }
    expect(screen.getByTestId('mb-chest-open')).toBeEnabled()
  })

  it('delivers exactly one reward from the pool and then allows continuing', async () => {
    const { onComplete, onClose } = renderChest()

    fireEvent.click(screen.getByTestId('mb-chest-open'))

    await waitFor(
      () => {
        expect(onComplete).toHaveBeenCalledTimes(1)
      },
      { timeout: 4000 },
    )
    const reward = onComplete.mock.calls[0]?.[0] as WheelReward
    expect(REWARDS).toContain(reward)

    expect(screen.getByText('You won!')).toBeInTheDocument()
    expect(screen.getByText(reward.label)).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('mb-chest-continue'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ignores repeated open taps while the chest is opening', async () => {
    const { onComplete } = renderChest()

    const openButton = screen.getByTestId('mb-chest-open')
    fireEvent.click(openButton)
    fireEvent.click(openButton)
    fireEvent.click(openButton)

    await waitFor(
      () => {
        expect(onComplete).toHaveBeenCalledTimes(1)
      },
      { timeout: 4000 },
    )
  })
})
