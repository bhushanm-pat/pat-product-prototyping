import { describe, expect, it } from 'vitest'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import {
  buildAccountOverviewFormData,
  buildAccountSignupData,
  formatAccountBirthday,
  formatAccountSignupData,
  getAccountKycStatusBadge,
  getInvitedByDisplayData,
} from '@/backoffice/components/pages/account/accountGeneralInfoViewModel'

const profile = mockAccountData.profile
const kyc = mockAccountData.kycOverview

const makeProfile = (overrides: Partial<AccountProfile>): AccountProfile => ({
  ...profile,
  ...overrides,
})

describe('accountGeneralInfoViewModel', () => {
  it('builds overview form data from profile and KYC fixtures', () => {
    const formData = buildAccountOverviewFormData(makeProfile({ accountType: 'VIP', isTestAccount: true }), kyc)

    expect(formData).toMatchObject({
      customerId: `CUST-${profile.id}`,
      kycStatus: 'verified',
      status: 'active',
      mode: 'sweepstake',
      vipProfileEnabled: true,
      internal: true,
      contactEmail: profile.email,
      authEmail: profile.email,
    })
    expect(formatAccountBirthday(formData.birthday)).toBe('Jun 15, 1985')
    expect(getAccountKycStatusBadge(formData.kycStatus)).toEqual({ label: 'VERIFIED', variant: 'success' })
    expect(getAccountKycStatusBadge('pending')).toEqual({ label: 'PENDING', variant: 'warning' })
  })

  it('builds and formats signup display data without changing placeholder fields', () => {
    const signupData = buildAccountSignupData(makeProfile({ country: '', referralCode: null }))
    const formatted = formatAccountSignupData({ ...signupData, firstPurchaseAt: null, firstPurchaseAmount: null })

    expect(signupData.registrationCountry).toBe('US')
    expect(signupData.utmSource).toBeNull()
    expect(signupData.promoCodeUsed).toBeNull()
    expect(formatted.registeredAtFormatted).toContain('2023')
    expect(formatted.firstPurchaseFormatted).toBe('No purchase yet')
  })

  it('builds invited-by display data only when an inviter exists', () => {
    expect(getInvitedByDisplayData(null)).toBeNull()

    const invitedBy = getInvitedByDisplayData('ACC-REF-1')

    expect(invitedBy).toMatchObject({
      accountId: 'ACC-REF-1',
      email: 'r***@gmail.com',
      displayName: 'Referrer123',
      invitedAt: '2023-06-14T08:00:00Z',
    })
    expect(invitedBy?.invitedAtFormatted).toContain('2023')
  })
})
