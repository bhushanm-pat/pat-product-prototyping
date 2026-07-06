/**
 * Send Email Page
 * Allows sending emails to accounts from the Payment backoffice.
 */

import React, { useState } from 'react'
import { FilterSelect, Button, Textarea, Input, Radio } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import {
  EMAIL_TEMPLATE_OPTIONS,
  getAccountCountHint,
  getEmailTemplatePreview,
  getNonEmptyAccountIds,
  getSendEmailConfirmation,
  validateSendEmailForm,
} from './view-models/paymentFormHelpers'

interface SendEmailPageProps {
  view: PaymentFeatureView
}

/**
 * Send Email feature page
 */
export const SendEmailPage: React.FC<SendEmailPageProps> = () => {
  return <SendEmailView />
}

// ============================================================================
// Send Email View
// ============================================================================

const SendEmailView: React.FC = () => {
  const [accountIds, setAccountIds] = useState('')
  const [templateCode, setTemplateCode] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [useTemplate, setUseTemplate] = useState(true)

  const handleClear = () => {
    setAccountIds('')
    setTemplateCode('')
    setSubject('')
    setBody('')
  }

  const handleSend = () => {
    const validationMessage = validateSendEmailForm({ accountIds, useTemplate, templateCode, subject })
    if (validationMessage) {
      alert(validationMessage)
      return
    }

    alert(getSendEmailConfirmation(useTemplate, getNonEmptyAccountIds(accountIds).length))
  }

  const accountCount = getNonEmptyAccountIds(accountIds).length
  const templatePreview = getEmailTemplatePreview(templateCode)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Send Email</h2>
        <p className='text-sm text-bo-text-secondary'>Send emails to one or multiple accounts</p>
      </div>

      <div className='flex items-start gap-2 p-4 bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg'>
        <span className='text-lg'>⚠️</span>
        <span className='text-sm text-bo-amber-500'>
          Emails will be sent immediately. Please verify the recipient list and content before sending.
        </span>
      </div>

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm p-6 flex flex-col gap-6'>
        {/* Recipients */}
        <Textarea
          label='Account IDs'
          placeholder={'Enter account IDs, one per line...\nacc_12345\nacc_12346\nacc_12347'}
          value={accountIds}
          onChange={(e) => {
            setAccountIds(e.target.value)
          }}
          rows={6}
          hint={getAccountCountHint(accountIds, 'recipient(s)')}
        />

        {/* Email Type Toggle */}
        <div className='flex flex-col gap-2'>
          <label className='text-sm font-medium text-bo-text-primary'>Email Type</label>
          <div className='flex items-center gap-6'>
            <Radio
              name='email-type'
              checked={useTemplate}
              onChange={() => {
                setUseTemplate(true)
              }}
              label='Use Template'
            />
            <Radio
              name='email-type'
              checked={!useTemplate}
              onChange={() => {
                setUseTemplate(false)
              }}
              label='Custom Email'
            />
          </div>
        </div>

        {useTemplate ? (
          /* Template Selection */
          <div className='flex flex-col gap-2'>
            <FilterSelect
              label='Email Template'
              value={templateCode}
              onChange={setTemplateCode}
              options={EMAIL_TEMPLATE_OPTIONS}
              placeholder='Select a template...'
            />
            <span className='text-xs text-bo-text-secondary'>
              Select a pre-configured email template. Variables will be automatically populated.
            </span>
          </div>
        ) : (
          /* Custom Email */
          <>
            <Input
              label='Subject'
              type='text'
              placeholder='Enter email subject...'
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value)
              }}
            />
            <Textarea
              label='Body'
              placeholder={
                'Enter email body...\n\nYou can use variables like:\n{{account_id}} - Account ID\n{{full_name}} - Customer name\n{{email}} - Customer email'
              }
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
              }}
              rows={10}
              hint='HTML is supported. Use {{variable}} syntax for dynamic content.'
            />
          </>
        )}

        <div className='flex items-center gap-2'>
          <Button data-testid='send-email-page-clear' variant='warning' onClick={handleClear}>
            Clear
          </Button>
          <Button variant='secondary'>Preview</Button>
          <Button data-testid='send-email-page-send' variant='primary' onClick={handleSend}>
            Send to {accountCount} Account(s)
          </Button>
        </div>
      </div>

      {/* Template Preview Section */}
      {useTemplate && templateCode && (
        <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
          <div className='px-6 py-4 border-b border-bo-border-default bg-bo-gray-50'>
            <h3 className='text-lg font-semibold text-bo-text-primary'>Template Preview</h3>
          </div>
          <div className='p-6'>
            <div className='mb-4'>
              <strong className='text-sm text-bo-text-secondary'>Subject:</strong>{' '}
              <span className='text-sm text-bo-text-primary'>{templatePreview.subject}</span>
            </div>
            <div className='p-4 bg-bo-gray-50 rounded-lg'>
              <p className='text-sm text-bo-text-secondary'>{templatePreview.body}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
