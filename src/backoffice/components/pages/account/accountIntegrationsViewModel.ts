import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export interface ZendeskFormData {
  active: boolean
  email: string
  name: string
  country: string
  state: string
  city: string
  zip: string
  date_of_birth: string
  phone: string
  address: string
  notes: string
  tags: string[]
  locale: string
  last_login_at: string | null
  verified: boolean
  zendeskUserId: string
}

export interface TrustPilotData {
  connected: boolean
  email: string
  trustPilotUserId: string
  reviewsWritten: number
  lastReviewAt: string | null
  averageRating: number
  invitesSent: number
  lastInviteSentAt: string | null
}

export interface TrustPilotReview {
  id: number
  rating: number
  title: string
  content: string
  createdAt: string
  createdAtFormatted: string
  status: string
}

export type AccountIntegrationBadgeVariant = BadgeVariant

export type AccountIntegrationBadgeModel = BadgeModel

export interface TrustPilotReviewRow {
  id: number
  rating: number
  fadedRating: number
  title: string
  status: AccountIntegrationBadgeModel
  createdAt: string
}

/**
 * Builds the Account Integrations Zendesk form fixture from profile data.
 */
export const buildZendeskFormData = (profile: AccountProfile): ZendeskFormData => ({
  active: true,
  email: profile.email,
  name: `${profile.firstName} ${profile.lastName}`,
  country: 'United States',
  state: profile.state || 'California',
  city: 'Los Angeles',
  zip: '90001',
  date_of_birth: '1985-06-15',
  phone: '+1 (555) 123-4567',
  address: '123 Main Street, Apt 4B',
  notes: 'VIP customer since 2023. Prefers email communication. Has previously requested higher redemption limits.',
  tags: ['vip', 'high-value', 'us-west'],
  locale: 'en-US',
  last_login_at: profile.lastActiveAt,
  verified: true,
  zendeskUserId: 'ZD-12847563',
})

/**
 * Checks whether Zendesk and account auth emails diverge.
 */
export const hasZendeskEmailMismatch = (zendeskData: ZendeskFormData, accountAuthEmail: string): boolean =>
  zendeskData.email !== accountAuthEmail

/**
 * Formats the Zendesk last-login timestamp.
 */
export const formatZendeskLastLogin = (lastLoginAt: string | null): string =>
  lastLoginAt
    ? new Date(lastLoginAt).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'N/A'

/**
 * Builds the Account Integrations TrustPilot summary fixture from profile data.
 */
export const buildTrustPilotData = (profile: AccountProfile): TrustPilotData => ({
  connected: true,
  email: profile.email,
  trustPilotUserId: 'TP-USR-12847563',
  reviewsWritten: 3,
  lastReviewAt: '2024-12-15T14:30:00Z',
  averageRating: 4.5,
  invitesSent: 5,
  lastInviteSentAt: '2025-01-10T08:00:00Z',
})

/**
 * Returns the TrustPilot connection badge model.
 */
export const getTrustPilotConnectionBadge = (connected: boolean): AccountIntegrationBadgeModel => ({
  variant: connected ? 'success' : 'secondary',
  label: connected ? 'CONNECTED' : 'NOT CONNECTED',
})

const formatDateOrNever = (date: string | null): string => (date ? new Date(date).toLocaleDateString() : 'Never')

/**
 * Formats a nullable TrustPilot date for summary fields.
 */
export const formatTrustPilotDate = formatDateOrNever

/**
 * Returns TrustPilot review fixtures with display dates.
 */
export const getTrustPilotReviews = (): TrustPilotReview[] =>
  [
    {
      id: 1,
      rating: 5,
      title: 'Amazing gaming experience!',
      content: 'Love the variety of games and the VIP rewards are fantastic.',
      createdAt: '2024-12-15T14:30:00Z',
      status: 'PUBLISHED',
    },
    {
      id: 2,
      rating: 4,
      title: 'Great customer support',
      content: 'Had a minor issue but support resolved it quickly.',
      createdAt: '2024-10-20T10:00:00Z',
      status: 'PUBLISHED',
    },
    {
      id: 3,
      rating: 5,
      title: 'Withdrawals are fast',
      content: 'Got my redemption processed within 24 hours.',
      createdAt: '2024-08-05T16:45:00Z',
      status: 'PUBLISHED',
    },
  ].map((review) => ({
    ...review,
    createdAtFormatted: new Date(review.createdAt).toLocaleDateString(),
  }))

/**
 * Returns TrustPilot review table rows with display metadata.
 */
export const getTrustPilotReviewRows = (reviews: readonly TrustPilotReview[]): TrustPilotReviewRow[] =>
  reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    fadedRating: 5 - review.rating,
    title: review.title,
    status: {
      variant: review.status === 'PUBLISHED' ? 'success' : 'secondary',
      label: review.status,
    },
    createdAt: review.createdAtFormatted,
  }))
