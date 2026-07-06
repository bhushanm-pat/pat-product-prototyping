import { describe, expect, it } from 'vitest'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import {
  buildAccountAddressData,
  formatAccountSubTabDate,
  getAccountInviteTableRows,
  getAccountInvites,
  getAddressVerificationBadge,
  getLinkedAccountTableRows,
  getLinkedAccounts,
} from '@/backoffice/components/pages/account/accountSubTabViewModels'

describe('accountSubTabViewModels', () => {
  it('builds address data and preserves profile fallbacks', () => {
    const address = buildAccountAddressData({ ...mockAccountData.profile, state: null, country: '' })

    expect(address).toMatchObject({
      address1: '123 Main Street',
      state: 'CA',
      country: 'US',
      addressVerified: true,
      verifiedAt: '2023-07-20T14:30:00Z',
    })
    expect(formatAccountSubTabDate(address.verifiedAt)).toContain('2023')
    expect(getAddressVerificationBadge(address.addressVerified)).toEqual({ label: 'VERIFIED', variant: 'success' })
    expect(getAddressVerificationBadge(false)).toEqual({ label: 'NOT VERIFIED', variant: 'warning' })
  })

  it('returns invite rows with formatted date and fallback labels', () => {
    const invites = getAccountInvites()

    expect(invites).toHaveLength(3)
    expect(invites[0]?.invitedAtFormatted).toContain('2024')
    expect(invites[2]).toMatchObject({
      status: 'PENDING',
      firstPurchaseAtFormatted: '-',
      rewardEarnedDisplay: '-',
    })

    expect(getAccountInviteTableRows([invites[2]])).toEqual([
      {
        id: 3,
        invitedAccountId: '12847698',
        displayName: 'JennyCool',
        status: { variant: 'warning', label: 'PENDING' },
        invitedAt: formatAccountSubTabDate('2025-01-10T08:00:00Z'),
        firstPurchaseAt: '-',
        rewardEarned: '-',
      },
    ])
  })

  it('returns linked account rows with display link labels', () => {
    const links = getLinkedAccounts()
    const firstLink = links[0]

    expect(firstLink?.linkTypeDisplay).toBe('SAME DEVICE')
    expect(firstLink?.linkedAtFormatted).toBe(formatAccountSubTabDate('2024-03-15T10:00:00Z'))
    expect(firstLink ? getLinkedAccountTableRows([firstLink]) : []).toEqual([
      {
        id: 1,
        linkedAccountId: '12847000',
        displayName: 'JohnD_alt',
        linkType: { variant: 'info', label: 'SAME DEVICE' },
        linkReason: 'Same device fingerprint detected',
        status: { variant: 'success', label: 'ACTIVE' },
        linkedAt: formatAccountSubTabDate('2024-03-15T10:00:00Z'),
      },
    ])
  })
})
