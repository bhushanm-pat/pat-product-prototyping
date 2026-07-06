import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { DEFAULT_BRAND_ID } from '@/app/brands'
import { SequentialSlimQuestLineDialog } from '@/app/components/dialogs/SequentialSlimQuestLineDialog'
import type { Quest, QuestLineDialogProps, Reward } from '@/app/types/questline'
import { renderWithProviders } from '@/tests/test-utils'

const gcReward: Reward = {
  type: 'GC',
  amount: 1000,
  iconUrl: '/assets/images/rewards/gold-coins.webp',
}

const scReward: Reward = {
  type: 'SC',
  amount: 1.5,
  iconUrl: '/assets/images/rewards/sweeps-coins.webp',
}

function buildQuest(overrides: Partial<Quest> & Pick<Quest, 'questCode' | 'ranking' | 'status'>): Quest {
  return {
    title: `Quest ${String(overrides.ranking + 1)}`,
    description: '',
    progress: overrides.status === 'completed' ? 100 : 50,
    rewards: [gcReward],
    ...overrides,
  }
}

function buildProps(overrides: Partial<QuestLineDialogProps> = {}): QuestLineDialogProps {
  return {
    isOpen: true,
    questlineCode: 'sequential-slim-demo',
    title: 'Superstar Slim Trail',
    description: 'Complete compact quests for rewards.',
    headerImageUrl: '/assets/images/questlines/header.webp',
    endTime: Date.now() + 60_000,
    quests: [
      buildQuest({ questCode: 'slim-q1', ranking: 0, status: 'unclaimed', progress: 100 }),
      buildQuest({ questCode: 'slim-q2', ranking: 1, status: 'unclaimed', progress: 100 }),
      buildQuest({ questCode: 'slim-q3', ranking: 2, status: 'in_progress', progress: 30 }),
    ],
    bonusReward: {
      rewards: [gcReward],
      claimed: false,
      progressRequired: 3,
    },
    onClose: vi.fn(),
    animationType: 'none',
    ...overrides,
  }
}

describe('SequentialSlimQuestLineDialog', () => {
  it('renders an icon-only close control', () => {
    renderWithProviders(<SequentialSlimQuestLineDialog {...buildProps()} />)

    const closeButton = screen.getByTestId('sequential-slim-dialog-close')

    expect(closeButton).toHaveAccessibleName('Close modal')
    expect(closeButton).not.toHaveTextContent('Close')
    expect(closeButton).toHaveStyle({
      minHeight: '44px',
      minWidth: '44px',
    })
  })

  it('renders compact questline content and calls the header link handler', () => {
    const onHeaderLinkClick = vi.fn()

    renderWithProviders(
      <SequentialSlimQuestLineDialog
        {...buildProps({
          linkBackToSelectedQuestlineTemplateCode: 'ql-tpl-linked',
          onHeaderLinkClick,
        })}
      />,
    )

    expect(screen.getByTestId('sequential-slim-dialog')).toBeInTheDocument()
    expect(screen.getByTestId('modal-content')).toHaveClass('sequential-slim-dialog__content')
    expect(screen.getAllByTestId('sequential-slim-quest-card')[0]).toHaveClass('sequential-slim-dialog__quest-card')
    expect(screen.getByAltText('Superstar Slim Trail')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open linked questline ql-tpl-linked' }))
    expect(onHeaderLinkClick).toHaveBeenCalledTimes(1)
  })

  it('claims every unclaimed quest from the primary action', () => {
    const onQuestAction = vi.fn()

    renderWithProviders(<SequentialSlimQuestLineDialog {...buildProps({ onQuestAction })} />)

    fireEvent.click(screen.getByTestId('sequential-slim-primary-action'))

    expect(onQuestAction).toHaveBeenCalledTimes(2)
    expect(onQuestAction).toHaveBeenNthCalledWith(1, 'slim-q1', 'claim')
    expect(onQuestAction).toHaveBeenNthCalledWith(2, 'slim-q2', 'claim')
  })

  it('claims the bonus when all quests are completed and bonus is unclaimed', () => {
    const onClaimBonus = vi.fn()

    renderWithProviders(
      <SequentialSlimQuestLineDialog
        {...buildProps({
          quests: [
            buildQuest({ questCode: 'slim-q1', ranking: 0, status: 'completed' }),
            buildQuest({ questCode: 'slim-q2', ranking: 1, status: 'completed' }),
          ],
          bonusReward: {
            rewards: [gcReward],
            claimed: false,
            progressRequired: 2,
          },
          onClaimBonus,
        })}
      />,
    )

    fireEvent.click(screen.getByTestId('sequential-slim-primary-action'))

    expect(onClaimBonus).toHaveBeenCalledTimes(1)
  })

  it('formats GC labels compactly and SC labels with two decimals', () => {
    renderWithProviders(
      <SequentialSlimQuestLineDialog
        {...buildProps({
          quests: [
            buildQuest({
              questCode: 'slim-q1',
              ranking: 0,
              status: 'in_progress',
              progress: 30,
              rewards: [{ ...gcReward, amount: 7000 }],
            }),
            buildQuest({ questCode: 'slim-q2', ranking: 1, status: 'in_progress', progress: 0, rewards: [scReward] }),
          ],
        })}
      />,
    )

    expect(screen.getByText('GC 7k')).toBeInTheDocument()
    expect(screen.getByText('FREE SC 1.50')).toBeInTheDocument()
  })

  it('toggles the "How does it work?" tooltip from the header info button', () => {
    renderWithProviders(<SequentialSlimQuestLineDialog {...buildProps()} />)

    expect(screen.queryByTestId('sequential-slim-info-tooltip')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('sequential-slim-info'))

    const tooltip = screen.getByTestId('sequential-slim-info-tooltip')
    expect(tooltip).toHaveTextContent('How does it work?')
    expect(tooltip).toHaveTextContent(
      'Complete all 3 quests to unlock rewards. Complete all before the time runs out to earn the ultimate reward.',
    )

    fireEvent.click(screen.getByTestId('sequential-slim-info'))
    expect(screen.queryByTestId('sequential-slim-info-tooltip')).not.toBeInTheDocument()
  })

  describe('locked quest treatment', () => {
    afterEach(() => {
      useBrandStore.getState().setBrand(DEFAULT_BRAND_ID)
    })

    const lockedQuests = [
      buildQuest({ questCode: 'slim-q1', ranking: 0, status: 'in_progress', progress: 30 }),
      buildQuest({ questCode: 'slim-q2', ranking: 1, status: 'locked', progress: 0 }),
    ]

    it('renders the MegaBonanza badge image instead of the text label', () => {
      useBrandStore.getState().setBrand('megabonanza')

      renderWithProviders(<SequentialSlimQuestLineDialog {...buildProps({ quests: lockedQuests })} />)

      expect(screen.getByAltText('Locked')).toHaveAttribute(
        'src',
        '/assets/images/megabonanza/questlines/quest-locked-badge.png',
      )
      expect(screen.queryByText('Locked')).not.toBeInTheDocument()
    })

    it('keeps the text label for non-MegaBonanza brands', () => {
      renderWithProviders(<SequentialSlimQuestLineDialog {...buildProps({ quests: lockedQuests })} />)

      expect(screen.getByText('Locked')).toBeInTheDocument()
      expect(screen.queryByAltText('Locked')).not.toBeInTheDocument()
    })
  })
})
