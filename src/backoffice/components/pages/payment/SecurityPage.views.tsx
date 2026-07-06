import React, { useMemo, useState } from 'react'
import { Button, ButtonGroup, FilterSelect, ModelBadge, Radio, Table, Textarea } from '@/backoffice/components/ui'
import { MOCK_DYNAMIC_3DS_CHECKS } from '@/backoffice/data'
import {
  DEFAULT_THREE_DS_FILTERS,
  countMassUpdateAccountIds,
  filterThreeDsChecks,
  formatMassUpdate3dsMessage,
  getThreeDsRows,
  getThreeDsSummary,
} from '@/backoffice/components/pages/payment/view-models/securityViewModel'

/**
 * Renders the Dynamic 3DS Checks security subview.
 *
 * @returns JSX for dynamic 3DS filtering and table controls.
 */
export const Dynamic3dsCheckView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_THREE_DS_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_THREE_DS_FILTERS)
  }

  const actionOptions = [
    { value: 'enabled', label: 'Enabled' },
    { value: 'disabled', label: 'Disabled' },
    { value: 'challenge', label: 'Challenge' },
  ]

  const countryOptions = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'AU', label: 'Australia' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'brandId', label: 'Brand', sortable: true },
    { key: 'secure3dAction', label: '3DS Action', sortable: true, alignment: 'center' as const },
    { key: 'condition', label: 'Condition', sortable: false },
    { key: 'countries', label: 'Countries', sortable: false },
    { key: 'allowHighFraudScore', label: 'Allow High Fraud', sortable: true, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => filterThreeDsChecks(MOCK_DYNAMIC_3DS_CHECKS, filters), [filters])

  const data = getThreeDsRows(filteredData).map((check) => ({
    id: check.id,
    brandId: check.brandId,
    secure3dAction: <ModelBadge key={`action-${check.id}`} badge={check.secure3dAction} />,
    condition: check.condition ? (
      <code className='px-2 py-1 text-xs bg-bo-gray-100 rounded font-mono'>{check.condition}</code>
    ) : (
      <span className='text-bo-text-secondary'>None</span>
    ),
    countries: check.countries,
    allowHighFraudScore: <ModelBadge key={`fraud-${check.id}`} badge={check.allowHighFraudScore} />,
  }))

  const summary = getThreeDsSummary(MOCK_DYNAMIC_3DS_CHECKS)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Dynamic 3DS Checks</h2>
        <p className='text-sm text-bo-text-secondary'>Configure dynamic 3D Secure authentication rules</p>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.totalRules}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Total Rules</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-success'>{summary.enabledCount}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Enabled</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-amber-500'>{summary.challengeCount}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Challenge</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-secondary'>{summary.disabledCount}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Disabled</div>
        </div>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='3DS Action'
          value={filters.action}
          onChange={(v) => {
            setFilters({ ...filters, action: v })
          }}
          options={actionOptions}
          placeholder='All Actions'
        />
        <FilterSelect
          label='Country'
          value={filters.country}
          onChange={(v) => {
            setFilters({ ...filters, country: v })
          }}
          options={countryOptions}
          placeholder='All Countries'
        />

        <ButtonGroup
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'solid' },
            { text: 'Add Rule', icon: 'plus', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}

/**
 * Renders the Mass Update Account 3DS security subview.
 *
 * @returns JSX for bulk 3DS account update controls.
 */
export const MassUpdateAccount3dsView: React.FC = () => {
  const [accountIds, setAccountIds] = useState('')
  const [action, setAction] = useState<'enable' | 'disable'>('enable')

  const handleSubmit = () => {
    // Mock submission
    alert(formatMassUpdate3dsMessage(action, accountIds))
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Mass Update Account 3DS</h2>
        <p className='text-sm text-bo-text-secondary'>Bulk enable or disable 3D Secure for multiple accounts</p>
      </div>

      <div className='flex items-start gap-2 p-4 bg-bo-blue-50 border border-bo-blue-100 rounded-lg'>
        <span className='text-lg'>ℹ️</span>
        <span className='text-sm text-bo-blue-700'>
          Enter one account ID per line. This will update the 3DS settings for all specified accounts.
        </span>
      </div>

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6 flex flex-col gap-6'>
        <Textarea
          label='Account IDs'
          placeholder='Enter account IDs, one per line...'
          value={accountIds}
          onChange={(e) => {
            setAccountIds(e.target.value)
          }}
          rows={10}
          hint={`${String(countMassUpdateAccountIds(accountIds))} account(s) entered`}
        />

        <div className='flex flex-col gap-2'>
          <label className='text-sm font-medium text-bo-text-primary'>Action</label>
          <div className='flex items-center gap-6'>
            <Radio
              name='action'
              checked={action === 'enable'}
              onChange={() => {
                setAction('enable')
              }}
              label='Enable 3DS'
            />
            <Radio
              name='action'
              checked={action === 'disable'}
              onChange={() => {
                setAction('disable')
              }}
              label='Disable 3DS'
            />
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <Button
            data-testid='security-page-account-ids'
            variant='secondary'
            onClick={() => {
              setAccountIds('')
            }}
          >
            Clear
          </Button>
          <Button
            data-testid='security-page-submit'
            variant={action === 'enable' ? 'success' : 'warning'}
            onClick={handleSubmit}
          >
            {action === 'enable' ? 'Enable 3DS for Accounts' : 'Disable 3DS for Accounts'}
          </Button>
        </div>
      </div>
    </div>
  )
}
