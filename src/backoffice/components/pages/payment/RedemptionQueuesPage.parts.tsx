import React, { type ReactNode } from 'react'
import { ButtonGroup, FilterSelect, SearchForm } from '@/backoffice/components/ui'
import { type RedemptionFilters } from '@/backoffice/components/pages/payment/view-models/redemptionQueuesViewModel'

export type RedemptionQueueFilterKey = 'status' | 'riskStatus' | 'provider' | 'country' | 'accountId'

export interface RedemptionQueueNotice {
  icon: string
  text: string
  className: string
  textClassName: string
}

interface RedemptionQueueShellProps {
  title: string
  description: string
  notice: RedemptionQueueNotice | null
  children: ReactNode
}

interface RedemptionQueueFiltersProps {
  filters: RedemptionFilters
  setFilters: React.Dispatch<React.SetStateAction<RedemptionFilters>>
  fields: RedemptionQueueFilterKey[]
  onClear: () => void
  extraButtons?: RedemptionQueueExtraButton[]
}

interface RedemptionQueueExtraButton {
  text: string
  icon: 'check'
  variant: 'success'
}

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'pre_authorized', label: 'Pre-authorized' },
  { value: 'locked', label: 'Locked' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

const RISK_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'bi_approved', label: 'BI Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'payment_hold', label: 'Payment Hold' },
  { value: 'manual_review', label: 'Manual Review' },
]

const PROVIDER_OPTIONS = [
  { value: 'trustly_ach', label: 'Trustly ACH' },
  { value: 'paypal_direct', label: 'PayPal' },
  { value: 'skrill_wallet', label: 'Skrill' },
]

const COUNTRY_OPTIONS = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
]

/**
 * Renders shared redemption queue heading, optional notice, and content.
 *
 * @param props - Redemption queue shell props.
 * @param props.title - Queue title.
 * @param props.description - Queue helper copy.
 * @param props.notice - Optional queue count notice.
 * @param props.children - Filter and table content.
 * @returns JSX for the redemption queue shell.
 */
export const RedemptionQueueShell: React.FC<RedemptionQueueShellProps> = ({ title, description, notice, children }) => {
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>{title}</h2>
        <p className='text-sm text-bo-text-secondary'>{description}</p>
      </div>

      {notice && (
        <div className={`flex items-start gap-2 p-4 border rounded-lg ${notice.className}`}>
          <span className='text-lg'>{notice.icon}</span>
          <span className={`text-sm ${notice.textClassName}`}>{notice.text}</span>
        </div>
      )}

      {children}
    </div>
  )
}

/**
 * Renders the shared redemption queue filters and action buttons.
 *
 * @param props - Redemption queue filter props.
 * @param props.filters - Current queue filters.
 * @param props.setFilters - Filter state setter.
 * @param props.fields - Ordered filter controls to show.
 * @param props.onClear - Clears filters back to defaults.
 * @param props.extraButtons - Extra action buttons inserted before export.
 * @returns JSX for the redemption queue filter bar.
 */
export const RedemptionQueueFilters: React.FC<RedemptionQueueFiltersProps> = ({
  filters,
  setFilters,
  fields,
  onClear,
  extraButtons = [],
}) => {
  return (
    <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
      {fields.includes('status') && (
        <FilterSelect
          label='Status'
          value={filters.status}
          onChange={(value) => {
            setFilters((current) => ({ ...current, status: value }))
          }}
          options={STATUS_OPTIONS}
          placeholder='All Statuses'
        />
      )}
      {fields.includes('riskStatus') && (
        <FilterSelect
          label='Risk Status'
          value={filters.riskStatus}
          onChange={(value) => {
            setFilters((current) => ({ ...current, riskStatus: value }))
          }}
          options={RISK_STATUS_OPTIONS}
          placeholder='All Risk Statuses'
        />
      )}
      {fields.includes('provider') && (
        <FilterSelect
          label='Provider'
          value={filters.provider}
          onChange={(value) => {
            setFilters((current) => ({ ...current, provider: value }))
          }}
          options={PROVIDER_OPTIONS}
          placeholder='All Providers'
        />
      )}
      {fields.includes('country') && (
        <FilterSelect
          label='Country'
          value={filters.country}
          onChange={(value) => {
            setFilters((current) => ({ ...current, country: value }))
          }}
          options={COUNTRY_OPTIONS}
          placeholder='All Countries'
        />
      )}
      {fields.includes('accountId') && (
        <SearchForm
          value={filters.accountId}
          onChange={(value) => {
            setFilters((current) => ({ ...current, accountId: value }))
          }}
          placeholder='Account ID...'
          label='Account'
        />
      )}

      <ButtonGroup
        buttons={[
          { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: onClear },
          { text: 'Search', icon: 'search', variant: 'solid' },
          ...extraButtons,
          { text: 'Export', icon: 'download', variant: 'outline' },
        ]}
      />
    </div>
  )
}
