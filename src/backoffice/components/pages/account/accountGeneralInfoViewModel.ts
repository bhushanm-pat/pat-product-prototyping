import type { AccountProfile, KYCOverview } from '@/backoffice/data/account/accountTypes'
import type { BadgeModel } from '@/backoffice/components/ui/Badge'

export type AccountOverviewBadgeModel = BadgeModel

export const ACCOUNT_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'closed', label: 'Closed' },
]

export const ACCOUNT_MODE_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'gold', label: 'Gold' },
  { value: 'sweepstake', label: 'Sweepstake' },
  { value: 'sweepstake_preview', label: 'Sweepstake Preview' },
  { value: 'gold_free', label: 'Gold Free' },
  { value: 'sweepstake_preview_web', label: 'Sweepstake Preview Web' },
]

export interface AccountOverviewFormData {
  hash: string
  customerId: string
  lastFraudScore: number
  currency: string
  kycStatus: string
  status: string
  mode: string
  firstName: string
  lastName: string
  contactEmail: string
  phoneNumber: string
  authEmail: string
  birthday: string
  emailVerified: boolean
  vipProfileEnabled: boolean
  internal: boolean
}

/**
 * Returns the Account Overview KYC status badge model.
 */
export const getAccountKycStatusBadge = (kycStatus: string): AccountOverviewBadgeModel => ({
  label: kycStatus.toUpperCase(),
  variant: kycStatus === 'verified' ? 'success' : 'warning',
})

export interface AccountSignupData {
  registeredAt: string
  registrationIp: string
  registrationCountry: string
  registrationDevice: string
  registrationPlatform: string
  registrationSource: string
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  referralCode: string | null
  promoCodeUsed: string | null
  firstPurchaseAt: string | null
  firstPurchaseAmount: number | null
}

export interface AccountSignupDisplayData extends AccountSignupData {
  registeredAtFormatted: string
  firstPurchaseFormatted: string
}

export interface InvitedByDisplayData {
  accountId: string
  email: string
  displayName: string
  invitedAt: string
  invitedAtFormatted: string
}

/**
 * Builds the Account Overview form data from account profile and KYC fixtures.
 */
export const buildAccountOverviewFormData = (profile: AccountProfile, kyc: KYCOverview): AccountOverviewFormData => ({
  hash: 'a7b3c9d1e5f2g8h4i6j0k',
  customerId: `CUST-${profile.id}`,
  lastFraudScore: 12,
  currency: 'USD',
  kycStatus: kyc.status.toLowerCase(),
  status: profile.status.toLowerCase(),
  mode: 'sweepstake',
  firstName: profile.firstName,
  lastName: profile.lastName,
  contactEmail: profile.email,
  phoneNumber: '+1 (555) 123-4567',
  authEmail: profile.email,
  birthday: '1985-06-15',
  emailVerified: true,
  vipProfileEnabled: profile.accountType === 'VIP',
  internal: profile.isTestAccount,
})

/**
 * Formats the fixed Account Overview birth date label.
 */
export const formatAccountBirthday = (birthday: string): string =>
  new Date(birthday).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/**
 * Builds Account SignUp Info data from the account profile fixture.
 */
export const buildAccountSignupData = (profile: AccountProfile): AccountSignupData => ({
  registeredAt: profile.createdAt,
  registrationIp: '192.168.1.50',
  registrationCountry: profile.country || 'US',
  registrationDevice: 'iPhone 14 Pro',
  registrationPlatform: 'iOS 17.0',
  registrationSource: 'Organic',
  utmSource: null,
  utmMedium: null,
  utmCampaign: null,
  referralCode: profile.referralCode,
  promoCodeUsed: null,
  firstPurchaseAt: '2023-06-16T12:30:00Z',
  firstPurchaseAmount: 9.99,
})

/**
 * Adds display date labels to Account SignUp Info data.
 */
export const formatAccountSignupData = (signupData: AccountSignupData): AccountSignupDisplayData => ({
  ...signupData,
  registeredAtFormatted: new Date(signupData.registeredAt).toLocaleString(),
  firstPurchaseFormatted: signupData.firstPurchaseAt
    ? `${new Date(signupData.firstPurchaseAt).toLocaleDateString()} ($${String(signupData.firstPurchaseAmount)})`
    : 'No purchase yet',
})

/**
 * Builds the Account Invited By display model.
 */
export const getInvitedByDisplayData = (referredBy: string | null): InvitedByDisplayData | null =>
  referredBy
    ? {
        accountId: referredBy,
        email: 'r***@gmail.com',
        displayName: 'Referrer123',
        invitedAt: '2023-06-14T08:00:00Z',
        invitedAtFormatted: new Date('2023-06-14T08:00:00Z').toLocaleString(),
      }
    : null
