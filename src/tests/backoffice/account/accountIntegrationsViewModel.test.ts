import { describe, expect, it } from 'vitest'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
import type { AccountProfile } from '@/backoffice/data/account/accountTypes'
import {
  buildTrustPilotData,
  buildZendeskFormData,
  formatTrustPilotDate,
  formatZendeskLastLogin,
  getTrustPilotConnectionBadge,
  getTrustPilotReviewRows,
  getTrustPilotReviews,
  hasZendeskEmailMismatch,
} from '@/backoffice/components/pages/account/accountIntegrationsViewModel'

const profile = mockAccountData.profile

const makeProfile = (overrides: Partial<AccountProfile>): AccountProfile => ({
  ...profile,
  ...overrides,
})

describe('accountIntegrationsViewModel', () => {
  it('builds Zendesk data and detects email mismatches', () => {
    const zendeskData = buildZendeskFormData(makeProfile({ email: 'player@example.test', state: null }))

    expect(zendeskData).toMatchObject({
      email: 'player@example.test',
      name: `${profile.firstName} ${profile.lastName}`,
      state: 'California',
      locale: 'en-US',
      zendeskUserId: 'ZD-12847563',
    })
    expect(hasZendeskEmailMismatch(zendeskData, 'other@example.test')).toBe(true)
    expect(formatZendeskLastLogin(null)).toBe('N/A')
    expect(formatZendeskLastLogin(profile.lastActiveAt)).toContain('2025')
  })

  it('builds TrustPilot data and review display dates', () => {
    const trustPilotData = buildTrustPilotData(makeProfile({ email: 'player@example.test' }))
    const reviews = getTrustPilotReviews()

    expect(trustPilotData).toMatchObject({
      connected: true,
      email: 'player@example.test',
      trustPilotUserId: 'TP-USR-12847563',
      reviewsWritten: 3,
    })
    expect(formatTrustPilotDate(null)).toBe('Never')
    expect(getTrustPilotConnectionBadge(trustPilotData.connected)).toEqual({ variant: 'success', label: 'CONNECTED' })
    expect(getTrustPilotConnectionBadge(false)).toEqual({ variant: 'secondary', label: 'NOT CONNECTED' })
    expect(reviews.map((review) => review.id)).toEqual([1, 2, 3])
    expect(reviews[0]?.createdAtFormatted).toContain('2024')
  })

  it('builds TrustPilot review table rows', () => {
    const rows = getTrustPilotReviewRows([
      {
        id: 5,
        rating: 4,
        title: 'Good support',
        content: 'Support was fast.',
        createdAt: '2026-01-01T12:00:00Z',
        createdAtFormatted: '1/1/2026',
        status: 'DRAFT',
      },
    ])

    expect(rows).toEqual([
      {
        id: 5,
        rating: 4,
        fadedRating: 1,
        title: 'Good support',
        status: { variant: 'secondary', label: 'DRAFT' },
        createdAt: '1/1/2026',
      },
    ])
  })
})
