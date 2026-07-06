export interface EmailTemplateOption {
  value: string
  label: string
}

export interface EmailTemplatePreview {
  subject: string
  body: string
}

export interface SendEmailValidationInput {
  accountIds: string
  useTemplate: boolean
  templateCode: string
  subject: string
}

export type RtpAction = 'enable' | 'disable'

/**
 * Static send-email template options used by the mock form.
 */
export const EMAIL_TEMPLATE_OPTIONS: EmailTemplateOption[] = [
  { value: 'payment_confirmation', label: 'Payment Confirmation' },
  { value: 'redemption_approved', label: 'Redemption Approved' },
  { value: 'redemption_rejected', label: 'Redemption Rejected' },
  { value: 'kyc_reminder', label: 'KYC Reminder' },
  { value: 'account_verification', label: 'Account Verification' },
  { value: 'promotional', label: 'Promotional' },
  { value: 'custom', label: 'Custom Email' },
]

const EMAIL_TEMPLATE_PREVIEWS: Record<string, EmailTemplatePreview> = {
  payment_confirmation: {
    subject: 'Your payment has been confirmed',
    body: 'Thank you for your purchase! Your payment of {{amount}} has been successfully processed.',
  },
  redemption_approved: {
    subject: 'Good news! Your redemption is approved',
    body: 'Your redemption request for {{amount}} has been approved and is being processed.',
  },
  redemption_rejected: {
    subject: 'Update on your redemption request',
    body: 'Unfortunately, your redemption request could not be processed. Reason: {{reason}}',
  },
  kyc_reminder: {
    subject: 'Complete your verification',
    body: 'Please complete your account verification to unlock all features.',
  },
  account_verification: {
    subject: 'Verify your account',
    body: 'Click the link below to verify your email address and secure your account.',
  },
  promotional: {
    subject: 'Special offer just for you!',
    body: 'Get {{discount}}% off your next purchase! Limited time offer.',
  },
  custom: {
    subject: 'Custom subject...',
    body: 'Custom email body...',
  },
}

/**
 * Parses non-empty account ID lines exactly as the legacy forms did.
 */
export function getNonEmptyAccountIds(accountIds: string): string[] {
  return accountIds.split('\n').filter(Boolean)
}

/**
 * Builds the count hint for account ID textareas.
 */
export function getAccountCountHint(accountIds: string, noun = 'account(s)'): string {
  return `${String(getNonEmptyAccountIds(accountIds).length)} ${noun} entered`
}

/**
 * Returns the template preview strings for the selected email template.
 */
export function getEmailTemplatePreview(templateCode: string): EmailTemplatePreview {
  return EMAIL_TEMPLATE_PREVIEWS[templateCode] ?? { subject: '', body: '' }
}

/**
 * Returns the validation alert message for send-email form state.
 */
export function validateSendEmailForm(input: SendEmailValidationInput): string | null {
  if (getNonEmptyAccountIds(input.accountIds).length === 0) return 'Please enter at least one account ID'
  if (input.useTemplate && !input.templateCode) return 'Please select an email template'
  if (!input.useTemplate && !input.subject) return 'Please enter a subject'
  return null
}

/**
 * Builds the send-email confirmation alert text.
 */
export function getSendEmailConfirmation(useTemplate: boolean, accountCount: number): string {
  return `Email ${useTemplate ? 'template' : 'message'} will be sent to ${String(accountCount)} account(s)`
}

/**
 * Builds the RTP submit button label.
 */
export function getRtpSubmitLabel(action: RtpAction): string {
  return action === 'enable' ? 'Enable RTP for Accounts' : 'Disable RTP for Accounts'
}

/**
 * Builds the RTP completion alert text.
 */
export function getRtpConfirmation(action: RtpAction, accountCount: number): string {
  return `RTP ${action === 'enable' ? 'enabled' : 'disabled'} for ${String(accountCount)} accounts`
}
