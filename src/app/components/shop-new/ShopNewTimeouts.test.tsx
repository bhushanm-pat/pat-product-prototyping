import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BonusWheel } from '@/app/components/shop-new/BonusWheel/BonusWheel'
import { DailyReward } from '@/app/components/shop-new/DailyReward/DailyReward'
import { PostPurchaseUpsell } from '@/app/components/shop-new/PostPurchaseUpsell/PostPurchaseUpsell'
import type { WheelReward } from '@/app/types/shopNew'

const mocks = vi.hoisted(() => ({
  addGC: vi.fn(),
  addSC: vi.fn(),
  claimDailyReward: vi.fn(() => ({ gc: 500, sc: 1 })),
  playAppSound: vi.fn(),
}))

vi.mock('@/app/audio/appAudioManager', () => ({
  playAppSound: mocks.playAppSound,
}))

vi.mock('@/app/brands', () => ({
  useBrandId: () => 'playfame',
}))

vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  m: {
    button: 'button',
    div: 'div',
    img: 'img',
    section: 'section',
    span: 'span',
  },
  useReducedMotion: () => false,
}))

vi.mock('@/app/stores/core/useWalletStore', () => ({
  useWalletActions: () => ({ addGC: mocks.addGC, addSC: mocks.addSC }),
}))

vi.mock('@/app/stores/offers/useShopNewStore', () => ({
  useShopNewActions: () => ({
    claimDailyReward: mocks.claimDailyReward,
  }),
  useShopNewDailyReward: () => ({ dailyRewardClaimed: false, dailyRewardClaimedAt: null }),
}))

const REWARDS: WheelReward[] = [{ type: 'gc', amount: 1000, label: '+1,000 GC', probability: 1, color: 'red' }]

describe('shop-new timeout cleanup', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.addGC.mockClear()
    mocks.addSC.mockClear()
    mocks.claimDailyReward.mockClear()
    mocks.playAppSound.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not complete bonus wheel spin after unmount', () => {
    const onComplete = vi.fn()
    const { unmount } = render(<BonusWheel rewards={REWARDS} onComplete={onComplete} onClose={() => {}} />)

    fireEvent.click(screen.getByTestId('bonus-wheel-spin'))
    unmount()
    act(() => {
      vi.advanceTimersByTime(4000)
    })

    expect(onComplete).not.toHaveBeenCalled()
  })

  it('does not auto-dismiss post-purchase upsell after unmount', () => {
    const onDismiss = vi.fn()
    const { unmount } = render(
      <PostPurchaseUpsell gcAmount={1000} bonusPrice={1.99} currency='USD' onAccept={() => {}} onDismiss={onDismiss} />,
    )

    unmount()
    act(() => {
      vi.advanceTimersByTime(14_000)
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('does not finish manual post-purchase dismiss after unmount', () => {
    const onDismiss = vi.fn()
    const { unmount } = render(
      <PostPurchaseUpsell gcAmount={1000} bonusPrice={1.99} currency='USD' onAccept={() => {}} onDismiss={onDismiss} />,
    )

    act(() => {
      vi.advanceTimersByTime(1400)
    })
    fireEvent.click(screen.getByTestId('post-purchase-upsell-dismiss'))
    unmount()
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('does not claim daily reward after unmount', () => {
    const { unmount } = render(
      <MemoryRouter>
        <DailyReward />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByTestId('daily-reward-claim'))
    unmount()
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(mocks.claimDailyReward).not.toHaveBeenCalled()
    expect(mocks.addGC).not.toHaveBeenCalled()
    expect(mocks.addSC).not.toHaveBeenCalled()
    expect(mocks.playAppSound).not.toHaveBeenCalled()
  })
})
