import { describe, expect, it } from 'vitest'
import {
  EMAIL_TEMPLATE_OPTIONS,
  getAccountCountHint,
  getEmailTemplatePreview,
  getNonEmptyAccountIds,
  getRtpConfirmation,
  getRtpSubmitLabel,
  getSendEmailConfirmation,
  validateSendEmailForm,
} from '@/backoffice/components/pages/payment/view-models/paymentFormHelpers'

describe('paymentFormHelpers', () => {
  it('parses account ID lines using legacy non-empty-line behavior', () => {
    expect({
      ids: getNonEmptyAccountIds('acc_1\n\nacc_2\n   '),
      accountHint: getAccountCountHint('acc_1\nacc_2'),
      recipientHint: getAccountCountHint('acc_1\nacc_2', 'recipient(s)'),
    }).toEqual({
      ids: ['acc_1', 'acc_2', '   '],
      accountHint: '2 account(s) entered',
      recipientHint: '2 recipient(s) entered',
    })
  })

  it('returns stable email template options and previews', () => {
    expect({
      options: EMAIL_TEMPLATE_OPTIONS,
      approved: getEmailTemplatePreview('redemption_approved'),
      custom: getEmailTemplatePreview('custom'),
      missing: getEmailTemplatePreview('missing'),
    }).toEqual({
      options: [
        { value: 'payment_confirmation', label: 'Payment Confirmation' },
        { value: 'redemption_approved', label: 'Redemption Approved' },
        { value: 'redemption_rejected', label: 'Redemption Rejected' },
        { value: 'kyc_reminder', label: 'KYC Reminder' },
        { value: 'account_verification', label: 'Account Verification' },
        { value: 'promotional', label: 'Promotional' },
        { value: 'custom', label: 'Custom Email' },
      ],
      approved: {
        subject: 'Good news! Your redemption is approved',
        body: 'Your redemption request for {{amount}} has been approved and is being processed.',
      },
      custom: {
        subject: 'Custom subject...',
        body: 'Custom email body...',
      },
      missing: {
        subject: '',
        body: '',
      },
    })
  })

  it('validates send email form state in priority order', () => {
    expect({
      missingAccounts: validateSendEmailForm({
        accountIds: '',
        useTemplate: true,
        templateCode: '',
        subject: '',
      }),
      missingTemplate: validateSendEmailForm({
        accountIds: 'acc_1',
        useTemplate: true,
        templateCode: '',
        subject: '',
      }),
      missingSubject: validateSendEmailForm({
        accountIds: 'acc_1',
        useTemplate: false,
        templateCode: '',
        subject: '',
      }),
      validCustom: validateSendEmailForm({
        accountIds: 'acc_1',
        useTemplate: false,
        templateCode: '',
        subject: 'Subject',
      }),
    }).toEqual({
      missingAccounts: 'Please enter at least one account ID',
      missingTemplate: 'Please select an email template',
      missingSubject: 'Please enter a subject',
      validCustom: null,
    })
  })

  it('builds send email and RTP action labels', () => {
    expect({
      templateConfirmation: getSendEmailConfirmation(true, 2),
      messageConfirmation: getSendEmailConfirmation(false, 1),
      enableLabel: getRtpSubmitLabel('enable'),
      disableLabel: getRtpSubmitLabel('disable'),
      enableConfirmation: getRtpConfirmation('enable', 3),
      disableConfirmation: getRtpConfirmation('disable', 4),
    }).toEqual({
      templateConfirmation: 'Email template will be sent to 2 account(s)',
      messageConfirmation: 'Email message will be sent to 1 account(s)',
      enableLabel: 'Enable RTP for Accounts',
      disableLabel: 'Disable RTP for Accounts',
      enableConfirmation: 'RTP enabled for 3 accounts',
      disableConfirmation: 'RTP disabled for 4 accounts',
    })
  })
})
