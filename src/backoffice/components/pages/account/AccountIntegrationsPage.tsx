import React from 'react'
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  Badge,
  ModelBadge,
  CardTitle,
  Button,
  Input,
  Switch,
  Textarea,
} from '@/backoffice/components/ui'
import {
  useBoAccountNavigation,
  INTEGRATIONS_SUB_TABS,
  type IntegrationsSubTab,
} from '@/backoffice/stores/boAccountNavigationStore'
import { syncAccountBackofficeUrl } from '@/backoffice/lib/backofficeShareUrl'
import { mockAccountData } from '@/backoffice/data/account/accountWalletMockData'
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
import { AccountSubTabRail } from './subtabs/AccountSubTabRail'
/**
 * Renders the Account Integrations Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountIntegrationsPage: React.FC = () => {
  const { integrationsSubTab, setIntegrationsSubTab } = useBoAccountNavigation()

  return (
    <div className='flex flex-col gap-6'>
      <AccountSubTabRail
        activeTab={integrationsSubTab}
        ariaLabel='Account integration sections'
        onSelect={(tab) => {
          setIntegrationsSubTab(tab)
          syncAccountBackofficeUrl('Integrations', { integrationsSubTab: tab })
        }}
        tabs={INTEGRATIONS_SUB_TABS}
        testId='account-integrations-page-integrations-sub-tab'
      />

      <SubTabContent tab={integrationsSubTab} />
    </div>
  )
}

const SubTabContent: React.FC<{ tab: IntegrationsSubTab }> = ({ tab }) => {
  switch (tab) {
    case 'Zendesk':
      return <ZendeskSubTab />
    case 'TrustPilot':
      return <TrustPilotSubTab />
    default:
      return (
        <div className='flex items-center justify-center p-8 text-bo-text-secondary'>
          <p>Unknown sub-tab: {tab}</p>
        </div>
      )
  }
}

const ZendeskSubTab: React.FC = () => {
  const profile = mockAccountData.profile
  const mockZendeskFormData = buildZendeskFormData(profile)
  const emailMismatch = hasZendeskEmailMismatch(mockZendeskFormData, profile.email)
  const lastLoginFormatted = formatZendeskLastLogin(mockZendeskFormData.last_login_at)

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>❇�� Zendesk Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-6'>
          <div className='flex items-center justify-between'>
            <div className='flex flex-wrap gap-2'>
              {mockZendeskFormData.tags.map((tag) => (
                <Badge key={tag} variant='secondary'>
                  {tag}
                </Badge>
              ))}
            </div>
            <Badge variant='info'>{mockZendeskFormData.locale}</Badge>
          </div>

          <Input
            label='Zendesk User ID'
            value={mockZendeskFormData.zendeskUserId}
            inputClassName='font-mono'
            disabled
          />

          <Switch label='Active' value={mockZendeskFormData.active} onChange={() => {}} disabled />

          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>Contact Info</span>
            <div className='h-px flex-1 bg-bo-border-default' />
          </div>

          <Input label='Email' type='email' value={mockZendeskFormData.email} placeholder='you@example.com' readOnly />

          {emailMismatch && (
            <div className='flex items-center gap-2'>
              <Button variant='warning' size='sm'>
                Fix Email
              </Button>
              <span className='text-xs text-bo-danger'>Email does not match account</span>
            </div>
          )}

          <Input label='Name' value={mockZendeskFormData.name} placeholder='Enter value' readOnly />

          <Input label='Phone' value={mockZendeskFormData.phone} readOnly />

          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>Address</span>
            <div className='h-px flex-1 bg-bo-border-default' />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='Country' value={mockZendeskFormData.country} readOnly />
            <Input label='State' value={mockZendeskFormData.state} readOnly />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <Input label='City' value={mockZendeskFormData.city} readOnly />
            <Input label='Postal' value={mockZendeskFormData.zip} readOnly />
          </div>

          <Input label='Address' value={mockZendeskFormData.address} readOnly />

          <Input label='Birthday' type='date' value={mockZendeskFormData.date_of_birth} readOnly />

          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium text-bo-text-secondary uppercase tracking-wider'>Notes</span>
            <div className='h-px flex-1 bg-bo-border-default' />
          </div>

          <Textarea label='Notes' value={mockZendeskFormData.notes} rows={4} readOnly />

          <div className='flex justify-between pt-4 border-t border-bo-border-default'>
            <span className='text-xs text-bo-text-muted'>Last Login: {lastLoginFormatted}</span>
            <span className='text-xs font-medium text-bo-text-primary'>
              Verified: {mockZendeskFormData.verified ? '✅ Yes' : '❌ No'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const TrustPilotSubTab: React.FC = () => {
  const profile = mockAccountData.profile
  const mockTrustPilotData = buildTrustPilotData(profile)
  const mockReviews = getTrustPilotReviews()

  const columns = [
    { key: 'id', label: '🚩 ID', sortable: true },
    { key: 'rating', label: '⭐ Rating', sortable: true, alignment: 'center' as const },
    { key: 'title', label: '📝 Title', sortable: true },
    { key: 'status', label: '✓ Status', sortable: true, alignment: 'center' as const },
    { key: 'createdAt', label: '🗓️ Date', sortable: true },
  ]

  const data = getTrustPilotReviewRows(mockReviews).map((review) => ({
    id: review.id,
    rating: (
      <span className='text-bo-amber-500'>
        {'⭐'.repeat(review.rating)}
        <span className='opacity-30'>{'⭐'.repeat(review.fadedRating)}</span>
      </span>
    ),
    title: review.title,
    status: <ModelBadge badge={review.status} />,
    createdAt: review.createdAt,
  }))

  const lastReviewFormatted = formatTrustPilotDate(mockTrustPilotData.lastReviewAt)
  const lastInviteFormatted = formatTrustPilotDate(mockTrustPilotData.lastInviteSentAt)

  return (
    <>
      <Card>
        <CardHeader variant='gradient-blue'>
          <CardTitle>🌿 TrustPilot Integration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Connection Status</span>
              <ModelBadge badge={getTrustPilotConnectionBadge(mockTrustPilotData.connected)} />
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>TrustPilot User ID</span>
              <span className='text-sm text-bo-text-primary font-mono'>{mockTrustPilotData.trustPilotUserId}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Email</span>
              <span className='text-sm text-bo-text-primary'>{mockTrustPilotData.email}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Reviews Written</span>
              <span className='text-sm font-bold text-bo-primary'>{mockTrustPilotData.reviewsWritten}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Average Rating</span>
              <span className='text-sm text-bo-text-primary'>
                {'⭐'.repeat(Math.floor(mockTrustPilotData.averageRating))} ({mockTrustPilotData.averageRating}/5)
              </span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Last Review</span>
              <span className='text-sm text-bo-text-primary'>{lastReviewFormatted}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Invites Sent</span>
              <span className='text-sm text-bo-text-primary'>{mockTrustPilotData.invitesSent}</span>
            </div>
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium text-bo-text-secondary'>Last Invite Sent</span>
              <span className='text-sm text-bo-text-primary'>{lastInviteFormatted}</span>
            </div>
          </div>

          <div className='flex justify-end pt-4 mt-4 border-t border-bo-border-default'>
            <Button variant='secondary' disabled>
              Send Review Invite
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader variant='gradient-blue'>
          <CardTitle>📝 Reviews ({mockReviews.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
        </CardContent>
      </Card>
    </>
  )
}
