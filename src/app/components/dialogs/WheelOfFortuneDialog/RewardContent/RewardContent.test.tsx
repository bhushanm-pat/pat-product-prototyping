import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { DEFAULT_REWARDS_THEME } from './defaultTheme'
import { RewardContent } from './RewardContent'

const GC_PRIZE: PrizeTableItem = {
  code: 'prize-1',
  name: 'Win Prize',
  rank: 0,
  probability: 1,
  prizes: [
    {
      code: 'gc-prize',
      featureKey: 'gc',
      data: { gcAmount: 1000 },
    },
  ],
}

const NO_WIN_PRIZE: PrizeTableItem = {
  code: 'no-win',
  name: 'No Win',
  rank: 0,
  probability: 1,
  prizes: [
    {
      code: 'no-win-prize',
      featureKey: 'no_win',
      data: {},
    },
  ],
}

const MULTI_PRIZE: PrizeTableItem = {
  code: 'multi-prize',
  name: 'Multi',
  rank: 0,
  probability: 1,
  prizes: [
    { code: 'gc', featureKey: 'gc', data: { gcAmount: 5000 } },
    { code: 'sc', featureKey: 'sc', data: { scAmount: 25 } },
  ],
}

describe('RewardContent', () => {
  it('falls back to text header when selected header image is missing', () => {
    render(
      <RewardContent
        theme={DEFAULT_REWARDS_THEME}
        winningPrize={GC_PRIZE}
        headerImages={{ fail: '/fail.png' }}
        onClose={() => {}}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Congratulations!' })).toBeInTheDocument()
    expect(screen.queryByAltText('You Won!')).toBeNull()
  })

  it('shows success header image when provided and user won', () => {
    render(
      <RewardContent
        theme={DEFAULT_REWARDS_THEME}
        winningPrize={GC_PRIZE}
        headerImages={{ success: '/success.png', fail: '/fail.png' }}
        onClose={() => {}}
      />,
    )

    expect(screen.getByAltText('You Won!')).toHaveAttribute('src', '/success.png')
    expect(screen.queryByRole('heading')).toBeNull()
  })

  it('shows "Better Luck Next Time" text for no-win result without header image', () => {
    render(
      <RewardContent theme={DEFAULT_REWARDS_THEME} winningPrize={NO_WIN_PRIZE} headerImages={{}} onClose={() => {}} />,
    )

    expect(screen.getByRole('heading', { name: 'Better Luck Next Time' })).toBeInTheDocument()
  })

  it('shows fail header image for no-win result', () => {
    render(
      <RewardContent
        theme={DEFAULT_REWARDS_THEME}
        winningPrize={NO_WIN_PRIZE}
        headerImages={{ fail: '/fail.png', success: '/success.png' }}
        onClose={() => {}}
      />,
    )

    expect(screen.getByAltText('No Win')).toHaveAttribute('src', '/fail.png')
  })

  it('renders "Claim" button when onClaim is provided', () => {
    const onClaim = vi.fn()

    render(
      <RewardContent
        theme={DEFAULT_REWARDS_THEME}
        winningPrize={GC_PRIZE}
        headerImages={{}}
        onClose={() => {}}
        onClaim={onClaim}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Claim' }))
    expect(onClaim).toHaveBeenCalledTimes(1)
  })

  it('renders "Close" button when onClaim is not provided', () => {
    const onClose = vi.fn()

    render(<RewardContent theme={DEFAULT_REWARDS_THEME} winningPrize={GC_PRIZE} headerImages={{}} onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders GC and SC prizes with plus sign for multi-currency wins', () => {
    render(
      <RewardContent theme={DEFAULT_REWARDS_THEME} winningPrize={MULTI_PRIZE} headerImages={{}} onClose={() => {}} />,
    )

    // Both currency amounts should be displayed (compact format)
    expect(screen.getByText('5K')).toBeInTheDocument()
    expect(screen.getByText('25')).toBeInTheDocument()
    // Plus sign between them
    expect(screen.getByText('+')).toBeInTheDocument()
  })
})
