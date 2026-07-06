import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type AccountSubTabBadgeVariant = BadgeVariant

export type AccountSubTabBadgeModel = BadgeModel

export interface AccountAddressData {
  address1: string
  address2: string
  city: string
  state: string
  postalCode: string
  country: string
  addressVerified: boolean
  verifiedAt: string
}

export interface AccountInviteRow {
  id: number
  invitedAccountId: string
  email: string
  displayName: string
  status: string
  invitedAt: string
  invitedAtFormatted: string
  firstPurchaseAt: string | null
  firstPurchaseAtFormatted: string
  rewardEarned: string | null
  rewardEarnedDisplay: string
}

export interface LinkedAccountRow {
  id: number
  linkedAccountId: string
  email: string
  displayName: string
  linkType: string
  linkTypeDisplay: string
  linkReason: string
  linkedAt: string
  linkedAtFormatted: string
  status: string
}

export interface AccountInviteTableRow {
  id: number
  invitedAccountId: string
  displayName: string
  status: AccountSubTabBadgeModel
  invitedAt: string
  firstPurchaseAt: string
  rewardEarned: string
}

export interface LinkedAccountTableRow {
  id: number
  linkedAccountId: string
  displayName: string
  linkType: AccountSubTabBadgeModel
  linkReason: string
  status: AccountSubTabBadgeModel
  linkedAt: string
}

/**
 * Formats account sub-tab dates with the existing mock locale behavior.
 */
export const formatAccountSubTabDate = (date: string): string => new Date(date).toLocaleDateString()

/**
 * Builds Address sub-tab display data from account profile data.
 */
export const buildAccountAddressData = (profile: AccountProfile): AccountAddressData => ({
  address1: '123 Main Street',
  address2: 'Apt 4B',
  city: 'Los Angeles',
  state: profile.state || 'CA',
  postalCode: '90001',
  country: profile.country || 'US',
  addressVerified: true,
  verifiedAt: '2023-07-20T14:30:00Z',
})

/**
 * Returns the Address sub-tab verification badge model.
 */
export const getAddressVerificationBadge = (addressVerified: boolean): AccountSubTabBadgeModel => ({
  variant: addressVerified ? 'success' : 'warning',
  label: addressVerified ? 'VERIFIED' : 'NOT VERIFIED',
})

/**
 * Returns Invite sub-tab rows with display-safe fallback labels.
 */
export const getAccountInvites = (): AccountInviteRow[] =>
  [
    {
      id: 1,
      invitedAccountId: '12847590',
      email: 's***@gmail.com',
      displayName: 'SarahK',
      status: 'ACTIVE',
      invitedAt: '2024-08-15T10:00:00Z',
      firstPurchaseAt: '2024-08-16T14:30:00Z',
      rewardEarned: '50 SC',
    },
    {
      id: 2,
      invitedAccountId: '12847612',
      email: 'm***@yahoo.com',
      displayName: 'MikeT',
      status: 'ACTIVE',
      invitedAt: '2024-10-20T15:45:00Z',
      firstPurchaseAt: '2024-10-21T09:00:00Z',
      rewardEarned: '50 SC',
    },
    {
      id: 3,
      invitedAccountId: '12847698',
      email: 'j***@outlook.com',
      displayName: 'JennyCool',
      status: 'PENDING',
      invitedAt: '2025-01-10T08:00:00Z',
      firstPurchaseAt: null,
      rewardEarned: null,
    },
  ].map((invite) => ({
    ...invite,
    invitedAtFormatted: formatAccountSubTabDate(invite.invitedAt),
    firstPurchaseAtFormatted: invite.firstPurchaseAt ? formatAccountSubTabDate(invite.firstPurchaseAt) : '-',
    rewardEarnedDisplay: invite.rewardEarned || '-',
  }))

/**
 * Returns Linked Accounts sub-tab rows with display-safe labels.
 */
export const getLinkedAccounts = (): LinkedAccountRow[] =>
  [
    {
      id: 1,
      linkedAccountId: '12847000',
      email: 'j***2@gmail.com',
      displayName: 'JohnD_alt',
      linkType: 'SAME_DEVICE',
      linkReason: 'Same device fingerprint detected',
      linkedAt: '2024-03-15T10:00:00Z',
      status: 'ACTIVE',
    },
  ].map((account) => ({
    ...account,
    linkTypeDisplay: account.linkType.replace('_', ' '),
    linkedAtFormatted: formatAccountSubTabDate(account.linkedAt),
  }))

/**
 * Returns Invite table rows with badge metadata.
 */
export const getAccountInviteTableRows = (invites: readonly AccountInviteRow[]): AccountInviteTableRow[] =>
  invites.map((invite) => ({
    id: invite.id,
    invitedAccountId: invite.invitedAccountId,
    displayName: invite.displayName,
    status: getAccountInviteStatusBadge(invite.status),
    invitedAt: invite.invitedAtFormatted,
    firstPurchaseAt: invite.firstPurchaseAtFormatted,
    rewardEarned: invite.rewardEarnedDisplay,
  }))

/**
 * Returns Linked Accounts table rows with badge metadata.
 */
export const getLinkedAccountTableRows = (accounts: readonly LinkedAccountRow[]): LinkedAccountTableRow[] =>
  accounts.map((account) => ({
    id: account.id,
    linkedAccountId: account.linkedAccountId,
    displayName: account.displayName,
    linkType: { variant: 'info', label: account.linkTypeDisplay },
    linkReason: account.linkReason,
    status: getLinkedAccountStatusBadge(account.status),
    linkedAt: account.linkedAtFormatted,
  }))

const getAccountInviteStatusBadge = (status: string): AccountSubTabBadgeModel => ({
  variant: status === 'ACTIVE' ? 'success' : 'warning',
  label: status,
})

const getLinkedAccountStatusBadge = (status: string): AccountSubTabBadgeModel => ({
  variant: status === 'ACTIVE' ? 'success' : 'secondary',
  label: status,
})
