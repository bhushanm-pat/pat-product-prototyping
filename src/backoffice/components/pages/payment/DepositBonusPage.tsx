/**
 * Deposit Bonus Page
 * Displays deposit bonus reward configurations.
 */

import React, { useState, useMemo } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_DEPOSIT_BONUSES } from '@/backoffice/data'
import {
  DEFAULT_DEPOSIT_BONUS_FILTERS,
  filterDepositBonuses,
  getDepositBonusRows,
  getDepositBonusSummary,
} from './view-models/depositBonusViewModel'
import type { DepositBonusCoinRewardModel } from './view-models/depositBonusViewModel'

interface DepositBonusPageProps {
  view: PaymentFeatureView
}

/**
 * Deposit Bonus feature page
 */
export const DepositBonusPage: React.FC<DepositBonusPageProps> = () => {
  return <DepositBonusListView />
}

// ============================================================================
// Status Badges
// ============================================================================

const CoinReward: React.FC<{ reward: DepositBonusCoinRewardModel }> = ({ reward }) => {
  const className =
    reward.tone === 'gc'
      ? 'px-1.5 py-0.5 text-xs font-medium rounded bg-bo-amber-500/10 text-bo-amber-500'
      : 'px-1.5 py-0.5 text-xs font-medium rounded bg-bo-success/10 text-bo-success'

  return <span className={className}>{reward.label}</span>
}

// ============================================================================
// Deposit Bonus List View
// ============================================================================

const DepositBonusListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_DEPOSIT_BONUS_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_DEPOSIT_BONUS_FILTERS)
  }

  const activeOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true, alignment: 'center' as const },
    { key: 'depositRange', label: 'Deposit Range', sortable: false },
    { key: 'bonusPercent', label: 'Bonus %', sortable: true, alignment: 'right' as const },
    { key: 'coinRewards', label: 'Coin Rewards', sortable: false },
    { key: 'active', label: 'Status', sortable: true, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => filterDepositBonuses(MOCK_DEPOSIT_BONUSES, filters), [filters])

  const data = getDepositBonusRows(filteredData).map((bonus) => ({
    id: bonus.id,
    name: (
      <div>
        <div className='text-bo-text-primary'>{bonus.name}</div>
        {bonus.description && <div className='text-xs text-bo-text-secondary'>{bonus.description}</div>}
      </div>
    ),
    type: <ModelBadge key={`type-${bonus.id}`} badge={bonus.type} />,
    depositRange: bonus.depositRange,
    bonusPercent: bonus.bonusPercent,
    coinRewards: (
      <div className='flex gap-1'>
        {bonus.coinRewards.map((reward) => (
          <CoinReward key={reward.tone} reward={reward} />
        ))}
        {bonus.coinRewards.length === 0 && '-'}
      </div>
    ),
    active: <ModelBadge key={`active-${bonus.id}`} badge={bonus.active} />,
  }))

  const summary = getDepositBonusSummary(MOCK_DEPOSIT_BONUSES)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Deposit Bonus</h2>
        <p className='text-sm text-bo-text-secondary'>Configure deposit bonus rewards and matching rules</p>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.totalBonuses}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Total Bonuses</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-success'>{summary.activeBonuses}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Active</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.inactiveBonuses}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Inactive</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.averageBonusPercent.toFixed(0)}%</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Avg Bonus %</div>
        </div>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Status'
          value={filters.active}
          onChange={(v) => {
            setFilters({ ...filters, active: v })
          }}
          options={activeOptions}
          placeholder='All Statuses'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Search name or description...'
          label='Search'
        />

        <ButtonGroup
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'solid' },
            { text: 'Add Bonus', icon: 'plus', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
