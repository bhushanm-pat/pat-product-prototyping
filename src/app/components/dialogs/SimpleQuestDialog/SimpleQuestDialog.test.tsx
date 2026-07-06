import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Quest, QuestLineDialogProps, Reward } from '@/app/types/questline'
import { SimpleQuestDialog } from './SimpleQuestDialog'

vi.mock('@/app/providers')

vi.mock('@/app/stores/core/useAnimationParametersStore', () => ({
  useAnimationParametersActions: () => ({
    getParameters: () => ({}),
  }),
}))

vi.mock('@/app/brands', () => ({
  useBrandSelection: () => ({
    activeBrandId: 'playfame',
  }),
}))

vi.mock('@/app/components/dialogs/QuestLineDialog/QuestlineTimer', () => ({
  QuestlineTimer: ({ timerLabel = 'Ends in' }: { timerLabel?: string }) => (
    <div role='timer'>{timerLabel} stable timer</div>
  ),
}))

vi.mock('@/app/components/rewards/modal-celebrations/framer/ModalCelebrationsCoinsFountain', () => ({
  ModalCelebrationsCoinsFountain: () => <div data-testid='simple-quest-coin-fountain'>coin fountain</div>,
}))

const reward: Reward = {
  type: 'GC',
  amount: 1000,
  iconUrl: '/assets/images/rewards/gold-coins.webp',
}

const baseQuest: Quest = {
  questCode: 'quest-1',
  title: 'Win ten spins',
  description: 'Spin any game ten times.',
  status: 'in_progress',
  progress: 45,
  rewards: [reward],
  ranking: 0,
}

function buildProps(overrides: Partial<QuestLineDialogProps> = {}): QuestLineDialogProps {
  return {
    isOpen: true,
    questlineCode: 'simple-questline',
    title: 'Daily Sprint',
    description: 'Spin any game ten times.',
    headerImageUrl: '/assets/images/questlines/simple.webp',
    endTime: Date.now() + 60_000,
    quests: [baseQuest],
    bonusReward: {
      rewards: [reward],
      claimed: false,
      progressRequired: 1,
    },
    onClose: vi.fn(),
    animationType: 'none',
    ...overrides,
  }
}

function renderDialog(overrides: Partial<QuestLineDialogProps> = {}) {
  const props = buildProps(overrides)
  return {
    props,
    ...render(<SimpleQuestDialog {...props} />),
  }
}

describe('SimpleQuestDialog', () => {
  it('renders in-progress quest content and calls go action', () => {
    const onQuestAction = vi.fn()
    renderDialog({ onQuestAction })

    expect(screen.getByAltText('Daily Sprint')).toHaveAttribute('src', '/assets/images/questlines/simple.webp')
    expect(screen.getByRole('timer')).toHaveTextContent('Ends in stable timer')
    expect(screen.getByText('Spin any game ten times.')).toBeInTheDocument()
    expect(screen.getByText('45%')).toBeInTheDocument()
    expect(screen.getByText('GC 1K')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Go quest' }))

    expect(onQuestAction).toHaveBeenCalledExactlyOnceWith('quest-1', 'go')
  })

  it('claims unclaimed quest rewards and triggers the bonus claim', () => {
    const onQuestAction = vi.fn()
    const onClaimBonus = vi.fn()
    renderDialog({
      onQuestAction,
      onClaimBonus,
      quests: [
        {
          ...baseQuest,
          status: 'unclaimed',
          progress: 100,
        },
      ],
    })

    fireEvent.click(screen.getByRole('button', { name: 'Claim quest' }))

    expect(onQuestAction).toHaveBeenCalledExactlyOnceWith('quest-1', 'claim')
    expect(onClaimBonus).toHaveBeenCalledOnce()
    expect(screen.getByTestId('simple-quest-coin-fountain')).toBeInTheDocument()
  })

  it('renders completed quests with a disabled completed action', () => {
    renderDialog({
      quests: [
        {
          ...baseQuest,
          status: 'completed',
          progress: 100,
        },
      ],
    })

    expect(screen.getByRole('button', { name: 'Completed quest' })).toBeDisabled()
  })

  it('opens terms and conditions in a hardened new tab', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderDialog({ termsUrl: 'https://www.playfame.com/promotions/terms' })

    fireEvent.click(screen.getByRole('button', { name: 'Terms & Conditions' }))

    expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/promotions/terms')
    openSpy.mockRestore()
  })
})
