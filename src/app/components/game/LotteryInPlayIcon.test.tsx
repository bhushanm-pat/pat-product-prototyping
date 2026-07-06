import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LotteryUIState, TicketBalance } from '@/app/types/lottery'
import { LotteryInPlayIcon } from './LotteryInPlayIcon'

const mockOpen = vi.hoisted(() => vi.fn())

const lotteryStoreMocks = vi.hoisted(() => ({
  useFormattedCountdown: vi.fn<() => string>(),
  useFormattedExpirationCountdown: vi.fn<() => string>(),
  useLotteryDialogState: vi.fn<() => { isOpen: boolean; open: () => void; close: () => void }>(),
  useTicketBalance: vi.fn<() => TicketBalance>(),
  useUIState: vi.fn<() => LotteryUIState>(),
}))

vi.mock('@/app/brands', () => ({
  useBrand: () => ({ id: 'playfame' }),
}))

vi.mock('@/app/stores/features/useLotteryStore', () => ({
  useFormattedCountdown: lotteryStoreMocks.useFormattedCountdown,
  useFormattedExpirationCountdown: lotteryStoreMocks.useFormattedExpirationCountdown,
  useLotteryDialogState: lotteryStoreMocks.useLotteryDialogState,
  useTicketBalance: lotteryStoreMocks.useTicketBalance,
  useUIState: lotteryStoreMocks.useUIState,
}))

const MotionWrapper = ({ children }: { children: ReactNode }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
)

function ticketBalance(overrides: Partial<TicketBalance> = {}): TicketBalance {
  return {
    goldenProgress: 0,
    goldenTickets: 0,
    progressToNextTicket: 0.37,
    regularTickets: 15_000,
    sessionTickets: 0,
    ...overrides,
  }
}

function renderLotteryIcon() {
  return render(
    <MotionWrapper>
      <LotteryInPlayIcon />
    </MotionWrapper>,
  )
}

describe('LotteryInPlayIcon', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal(
      'IntersectionObserver',
      class MockIntersectionObserver {
        disconnect = vi.fn()
        observe = vi.fn()
      },
    )
    lotteryStoreMocks.useFormattedCountdown.mockReturnValue('09:58')
    lotteryStoreMocks.useFormattedExpirationCountdown.mockReturnValue('00:44')
    lotteryStoreMocks.useLotteryDialogState.mockReturnValue({ isOpen: false, open: mockOpen, close: vi.fn() })
    lotteryStoreMocks.useTicketBalance.mockReturnValue(ticketBalance())
    lotteryStoreMocks.useUIState.mockReturnValue('collecting')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the collecting opener with both sides, ticket count, countdown, and click wiring', () => {
    renderLotteryIcon()

    const button = screen.getByTestId('lottery-in-play-icon-open')
    expect(button).toHaveAttribute('type', 'button')

    expect(screen.getByAltText('Lottery')).toHaveAttribute('src', '/assets/images/in-game/lotto_wide_frontside.webp')
    expect(screen.getByAltText('Lottery tickets')).toHaveAttribute(
      'src',
      '/assets/images/in-game/lotto_wide_backside.webp',
    )
    expect(screen.getByAltText('Tickets')).toHaveAttribute('src', '/assets/images/in-game/ticket.webp')
    expect(screen.getByText('15K')).toBeInTheDocument()
    expect(screen.getByText('09:58')).toBeInTheDocument()

    fireEvent.click(button)

    expect(mockOpen).toHaveBeenCalledTimes(1)
  })

  it('renders the draw state with draw art, pulse, and no countdown or back tickets', () => {
    lotteryStoreMocks.useUIState.mockReturnValue('draw_available')

    renderLotteryIcon()

    const button = screen.getByTestId('lottery-in-play-icon-open')
    expect(button).toHaveClass('lottery-icon-pulse')
    expect(screen.getByAltText('Lottery')).toHaveAttribute('src', '/assets/images/in-game/lotto_wide_draw.webp')
    expect(screen.queryByText('09:58')).not.toBeInTheDocument()
    expect(screen.queryByAltText('Lottery tickets')).not.toBeInTheDocument()
    expect(screen.queryByAltText('Tickets')).not.toBeInTheDocument()
  })

  it('renders the claim state with claim art, expiration text, pulse, and no back tickets', () => {
    lotteryStoreMocks.useUIState.mockReturnValue('claim_available')

    renderLotteryIcon()

    const button = screen.getByTestId('lottery-in-play-icon-open')
    expect(button).toHaveClass('lottery-icon-pulse')
    expect(screen.getByAltText('Lottery')).toHaveAttribute('src', '/assets/images/in-game/lotto_wide_claim.webp')
    expect(screen.getByText('00:44')).toBeInTheDocument()
    expect(screen.queryByAltText('Lottery tickets')).not.toBeInTheDocument()
    expect(screen.queryByAltText('Tickets')).not.toBeInTheDocument()
  })
})
