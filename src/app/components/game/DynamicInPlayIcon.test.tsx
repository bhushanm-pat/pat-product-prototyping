import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { IconSlot } from '@/app/hooks/useIconSlots'
import { DynamicInPlayIcon } from './DynamicInPlayIcon'

const mockSelectOffer = vi.fn()
const mockUseChainOfferIconInfo =
  vi.fn<(offerId: string) => { isActive: boolean; isExpired: boolean; isCompleted: boolean; expiresAt: number }>()
const mockUseCountdownTimer = vi.fn<(endTime: string | number) => string>()
const mockUseQuestline = vi.fn()
const mockGetQuestlineEntryStatus = vi.fn()

vi.mock('@/app/brands', () => ({
  useBrand: () => ({ id: 'playfame', domain: 'playfame.com' }),
}))

vi.mock('@/app/stores/offers/useSelectedOffer', () => ({
  useSelectedOfferActions: () => ({
    selectOffer: mockSelectOffer,
  }),
}))

vi.mock('@/app/chainoffer-simulator/stores/useChainOfferSelectors', () => ({
  useChainOfferIconInfo: (offerId: string) => mockUseChainOfferIconInfo(offerId),
}))

vi.mock('@/app/hooks/countdown/useCountdownTimer', () => ({
  useCountdownTimer: (endTime: string | number) => mockUseCountdownTimer(endTime),
}))

vi.mock('@/app/questline-simulator/stores/useQuestlineSelectors', () => ({
  useQuestlineIconInfo: () => ({ isActive: true, progress: 50, timerTarget: Date.now() + 60_000 }),
}))

vi.mock('@/app/questline-simulator', () => ({
  useQuestline: (offerId: string) => mockUseQuestline(offerId),
  getQuestlineEntryStatus: (questline: unknown) => mockGetQuestlineEntryStatus(questline),
}))

vi.mock('@/app/randomreward-simulator', () => ({
  useRandomRewardIconInfo: () => ({ isActive: false, isExpired: true, isClaimed: true, expiresAt: 0 }),
  useRandomReward: () => null,
  getThemeConfig: () => ({ shortName: 'RR' }),
  getIconUrls: () => ({
    closedSmall: '',
    closedLarge: '',
    openSmall: '',
    openLarge: '',
  }),
}))

vi.mock('@/app/stores/features/useRandomRewardStore', () => ({
  useRandomRewardActions: () => ({
    assignReward: vi.fn(),
    openWheel: vi.fn(),
    clearAllRewards: vi.fn(),
  }),
}))

vi.mock('./LotteryInPlayIcon', () => ({
  LotteryInPlayIcon: () => <div data-testid='lottery-icon' />,
}))

vi.mock('./InPlayHeaderIcon', () => ({
  InPlayHeaderIcon: ({
    icon,
    alt,
    timerText,
    onClick,
  }: {
    icon: string
    alt?: string
    timerText?: string
    onClick?: () => void
  }) => (
    <div role='button' tabIndex={0} onClick={onClick}>
      <img src={icon} alt={alt ?? 'in-play-icon'} />
      <span>{timerText}</span>
    </div>
  ),
}))

const figmaChainOfferSlot: IconSlot = {
  slotId: 'slot-chain-figma-1',
  offerId: 'chain-figma-1',
  type: 'figmaChainOffer',
  dialogType: 'figmaChainOffer',
  offer: {
    id: 'chain-figma-1',
    type: 'chainOffer',
    subtype: 'figmaChainOffer',
    dialogType: 'figmaChainOffer',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired: false,
    isCompleted: false,
    startedAt: Date.now() - 60_000,
  },
}

const sequentialSlimSlot: IconSlot = {
  slotId: 'slot-sequential-slim-1',
  offerId: 'sequential-slim-1',
  type: 'sequentialSlim',
  dialogType: 'sequentialSlimQuest',
  offer: {
    id: 'sequential-slim-1',
    type: 'questline',
    subtype: 'sequentialSlim',
    dialogType: 'sequentialSlimQuest',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired: false,
    isCompleted: false,
    startedAt: Date.now() - 60_000,
  },
}

describe('DynamicInPlayIcon', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseChainOfferIconInfo.mockReturnValue({
      isActive: true,
      isExpired: false,
      isCompleted: false,
      expiresAt: Date.now() + 60_000,
    })
    mockUseQuestline.mockReturnValue({ id: 'sequential-slim-1' })
    mockGetQuestlineEntryStatus.mockReturnValue('in_progress')
    mockUseCountdownTimer.mockReturnValue('00:59')
  })

  it('renders figma chain offer icon for figmaChainOffer slot subtype', () => {
    render(<DynamicInPlayIcon slot={figmaChainOfferSlot} />)

    const image = screen.getByAltText('Figma Chain Offer')
    expect(image).toHaveAttribute('src', '/assets/images/home-features/Figma Chain Offer.webp')
  })

  it('routes figma chain offer click to figmaChainOffer dialog type', () => {
    render(<DynamicInPlayIcon slot={figmaChainOfferSlot} />)

    fireEvent.click(screen.getByRole('button'))
    expect(mockSelectOffer).toHaveBeenCalledWith('chain-figma-1', 'chainOffer', 'figmaChainOffer')
  })

  it('renders sequential slim questline icon for sequentialSlim slot subtype', () => {
    render(<DynamicInPlayIcon slot={sequentialSlimSlot} />)

    const image = screen.getByAltText('Sequential Slim Questline')
    expect(image).toHaveAttribute('src', '/assets/images/home-features/icon-superstar-quest.webp')
  })

  it('routes sequential slim questline click to sequentialSlimQuest dialog type', () => {
    render(<DynamicInPlayIcon slot={sequentialSlimSlot} />)

    fireEvent.click(screen.getByRole('button'))
    expect(mockSelectOffer).toHaveBeenCalledWith('sequential-slim-1', 'questline', 'sequentialSlimQuest')
  })
})
