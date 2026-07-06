import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import {
  DEFAULT_REWARD_LIMITS,
  RewardPicker,
  type Reward,
  type RewardPickerConfig,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import {
  RetoolChainOffersPage,
  RetoolQuestLinesPage,
  RetoolRandomRewardsPage,
} from '@/backoffice/retool/integration/RetoolFeatureHosts'
import { REWARD_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/table/columns'
import type { RewardTemplateRow } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/types'

function pickerConfig(): RewardPickerConfig {
  return {
    ...DEFAULT_REWARD_LIMITS,
    visibleTypes: ['collectible_pack', 'avatar_frame', 'avatar'],
    catalogs: {
      offerPicker: {} as RewardPickerConfig['catalogs']['offerPicker'],
      xpVariantPicker: {} as RewardPickerConfig['catalogs']['xpVariantPicker'],
      randomRewardPicker: { prefetch: vi.fn() } as unknown as RewardPickerConfig['catalogs']['randomRewardPicker'],
      gamePicker: {} as RewardPickerConfig['catalogs']['gamePicker'],
    },
  }
}

function RewardPickerHarness() {
  const [rewards, setRewards] = useState<Reward[]>([])
  return <RewardPicker value={rewards} onChange={setRewards} config={pickerConfig()} />
}

describe('RewardPicker gamification options', () => {
  it('renders card-pack, avatar-frame, and avatar reward forms from shared catalog options', () => {
    render(<RewardPickerHarness />)

    fireEvent.click(screen.getByTestId('reward-toggle-collectible_pack'))
    fireEvent.click(screen.getByTestId('reward-toggle-avatar_frame'))
    fireEvent.click(screen.getByTestId('reward-toggle-avatar'))

    const packSelect = screen.getByTestId('reward-card-pack-type')
    const frameSelect = screen.getByTestId('reward-avatar-frame-id')
    const avatarSelect = screen.getByTestId('reward-avatar-id')

    expect(packSelect).toHaveValue('basic')
    expect(within(packSelect).getByRole('option', { name: 'Royal Purple Pack' })).toBeInTheDocument()
    expect(frameSelect).toHaveValue('finisher')
    expect(within(frameSelect).getByRole('option', { name: 'Series Champion' })).toBeInTheDocument()
    expect(avatarSelect).toHaveValue('ginger-laughing-00001')
    expect(within(avatarSelect).getByRole('option', { name: 'Guy Grin' })).toBeInTheDocument()
  })

  it('labels card-pack reward types in reward-template list rows', () => {
    const rewardTypesColumn = REWARD_TEMPLATES_COLUMNS.find((column) => column.key === 'reward_types')
    if (rewardTypesColumn?.render === undefined) {
      throw new Error('Reward types column renderer is missing')
    }

    const row: RewardTemplateRow = {
      id: 1,
      code: 'rt-card-pack',
      name: 'Card Pack Template',
      active: true,
      created_at: '2026-06-07T00:00:00.000Z',
      modified_at: '2026-06-07T00:00:00.000Z',
      reward_types: ['collectible_pack', 'avatar'],
      rewards_count: 2,
    }

    render(<>{rewardTypesColumn.render(row)}</>)

    expect(screen.getByText('Card Pack')).toBeInTheDocument()
    expect(screen.getByText('Avatar')).toBeInTheDocument()
    expect(screen.queryByText('collectible_pack')).not.toBeInTheDocument()
  })

  it('exposes shared card-pack rewards in the Random Reward prize-table editor', async () => {
    render(<RetoolRandomRewardsPage view='RandomRewardsPrizesView' />)

    fireEvent.click(screen.getByTestId('random-reward-prize-tables-list-table-row-actions-prize-001-edit'))

    expect(await screen.findByTestId('prize-table-editor')).toBeInTheDocument()
    const picker = await screen.findByTestId('prize-item-0-reward-picker')
    fireEvent.click(within(picker).getByTestId('reward-toggle-collectible_pack'))

    const packSelect = within(picker).getByTestId('reward-card-pack-type')
    expect(packSelect).toHaveValue('basic')
    expect(within(packSelect).getByRole('option', { name: 'Royal Purple Pack' })).toBeInTheDocument()
  })

  it('exposes shared gamification rewards in chain-offer FREE item editors', async () => {
    render(<RetoolChainOffersPage view='ChainOffersTemplatesView' />)

    fireEvent.click(screen.getByTestId('chain-offer-templates-list-add'))

    expect(await screen.findByTestId('chain-offer-template-editor')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('chain-tab-items'))

    const picker = await screen.findByTestId('chain-item-0-reward-picker')
    fireEvent.click(within(picker).getByTestId('reward-toggle-collectible_pack'))
    fireEvent.click(within(picker).getByTestId('reward-toggle-avatar_frame'))
    fireEvent.click(within(picker).getByTestId('reward-toggle-avatar'))

    expect(within(picker).getByTestId('reward-card-pack-type')).toHaveValue('basic')
    expect(within(picker).getByTestId('reward-avatar-frame-id')).toHaveValue('finisher')
    expect(within(picker).getByTestId('reward-avatar-id')).toHaveValue('ginger-laughing-00001')
  })

  it('exposes shared gamification rewards in questline milestone editors', async () => {
    render(<RetoolQuestLinesPage view='QLTemplatesView' />)

    fireEvent.click(screen.getByTestId('questline-templates-list-add'))

    expect(await screen.findByTestId('questline-template-editor')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('tab-milestones'))
    fireEvent.click(screen.getByTestId('milestone-add'))

    const picker = await screen.findByTestId('milestone-0-reward-picker')
    fireEvent.click(within(picker).getByTestId('reward-toggle-collectible_pack'))
    fireEvent.click(within(picker).getByTestId('reward-toggle-avatar_frame'))
    fireEvent.click(within(picker).getByTestId('reward-toggle-avatar'))

    expect(within(picker).getByTestId('reward-card-pack-type')).toHaveValue('basic')
    expect(within(picker).getByTestId('reward-avatar-frame-id')).toHaveValue('finisher')
    expect(within(picker).getByTestId('reward-avatar-id')).toHaveValue('ginger-laughing-00001')
  })
})
