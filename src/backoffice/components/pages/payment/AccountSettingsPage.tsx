import React, { useState } from 'react'
import { Button, Textarea, Radio } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import {
  type RtpAction,
  getAccountCountHint,
  getNonEmptyAccountIds,
  getRtpConfirmation,
  getRtpSubmitLabel,
} from './view-models/paymentFormHelpers'

interface AccountSettingsPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Account Settings Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({ view }) => {
  switch (view) {
    case 'UpdateAccountRTPView':
      return <UpdateAccountRTPView />
    default:
      return <UpdateAccountRTPView />
  }
}

const UpdateAccountRTPView: React.FC = () => {
  const [accountIds, setAccountIds] = useState('')
  const [action, setAction] = useState<RtpAction>('enable')

  const handleSubmit = () => {
    alert(getRtpConfirmation(action, getNonEmptyAccountIds(accountIds).length))
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Mass Update Account RTP</h2>
        <p className='text-sm text-bo-text-secondary'>
          Bulk enable or disable Real-Time Payments for multiple accounts
        </p>
      </div>

      <div className='p-4 bg-bo-blue-50 border border-bo-blue-100 rounded-lg flex items-start gap-3 text-bo-blue-700'>
        <span className='text-lg'>ℹ️</span>
        <span className='text-sm'>
          Real-Time Payments (RTP) allows instant redemption processing. Enter one account ID per line to update RTP
          settings for all specified accounts.
        </span>
      </div>

      <div className='p-6 bg-white rounded-lg border border-bo-border-default shadow-sm flex flex-col gap-6'>
        <Textarea
          label='Account IDs'
          placeholder={'Enter account IDs, one per line...\nacc_12345\nacc_12346\nacc_12347'}
          value={accountIds}
          onChange={(e) => {
            setAccountIds(e.target.value)
          }}
          rows={10}
          hint={getAccountCountHint(accountIds)}
        />

        <div className='flex flex-col gap-1.5'>
          <label className='text-sm font-medium text-bo-text-secondary'>Action</label>
          <div className='flex items-center gap-6'>
            <Radio
              name='rtp-action'
              checked={action === 'enable'}
              onChange={() => {
                setAction('enable')
              }}
              label='Enable RTP'
            />
            <Radio
              name='rtp-action'
              checked={action === 'disable'}
              onChange={() => {
                setAction('disable')
              }}
              label='Disable RTP'
            />
          </div>
        </div>

        <div className='flex justify-end gap-2'>
          <Button
            data-testid='account-settings-page-account-ids'
            variant='secondary'
            onClick={() => {
              setAccountIds('')
            }}
          >
            Clear
          </Button>
          <Button
            data-testid='account-settings-page-submit'
            variant={action === 'enable' ? 'success' : 'warning'}
            onClick={handleSubmit}
          >
            {getRtpSubmitLabel(action)}
          </Button>
        </div>
      </div>

      <div className='p-6 bg-bo-gray-50 rounded-lg border border-bo-border-default'>
        <h3 className='text-lg font-medium text-bo-text-primary mb-2'>What is RTP?</h3>
        <p className='text-sm text-bo-text-secondary mb-4'>
          Real-Time Payments is a payment infrastructure that enables instant money transfers. When enabled for an
          account, redemptions can be processed immediately instead of through traditional ACH which can take 1-3
          business days.
        </p>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 text-sm'>
          <div>
            <strong className='text-bo-text-primary'>Processing Time:</strong>{' '}
            <span className='text-bo-text-secondary'>Instant (vs 1-3 days for ACH)</span>
          </div>
          <div>
            <strong className='text-bo-text-primary'>Availability:</strong>{' '}
            <span className='text-bo-text-secondary'>24/7/365</span>
          </div>
          <div>
            <strong className='text-bo-text-primary'>Limits:</strong>{' '}
            <span className='text-bo-text-secondary'>Up to $1,000,000 per transaction</span>
          </div>
        </div>
      </div>
    </div>
  )
}
