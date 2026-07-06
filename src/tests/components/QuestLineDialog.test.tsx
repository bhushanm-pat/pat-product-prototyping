import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { QuestLineDialog } from '@/app/components/dialogs/QuestLineDialog/QuestLineDialog'
import type { QuestLineDialogProps, Reward } from '@/app/types/questline'
import { renderWithProviders } from '@/tests/test-utils'

const reward: Reward = {
  type: 'GC',
  amount: 1000,
  iconUrl: '/assets/images/rewards/gold-coins.webp',
}

function buildProps(): QuestLineDialogProps {
  return {
    isOpen: true,
    questlineCode: 'questline-demo',
    title: 'Daily Trail',
    description: 'Complete quests for rewards.',
    headerImageUrl: '/assets/images/questlines/header.webp',
    endTime: Date.now() + 60_000,
    quests: [
      {
        questCode: 'quest-1',
        title: 'Quest 1',
        description: '',
        status: 'in_progress',
        progress: 50,
        rewards: [reward],
        ranking: 0,
      },
    ],
    bonusReward: {
      rewards: [reward],
      claimed: false,
      progressRequired: 1,
    },
    onClose: vi.fn(),
    animationType: 'none',
  }
}

describe('QuestLineDialog', () => {
  it('renders an icon-only close control', () => {
    renderWithProviders(<QuestLineDialog {...buildProps()} />)

    const closeButton = screen.getByTestId('quest-line-dialog-close-modal')

    expect(closeButton).toHaveAccessibleName('Close modal')
    expect(closeButton).not.toHaveTextContent('Close')
    expect(closeButton).toHaveStyle({
      minHeight: '44px',
      minWidth: '44px',
    })
  })
})
