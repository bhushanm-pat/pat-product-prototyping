import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, Table, ModelBadge } from '@/backoffice/components/ui'
import {
  getAccountInviteTableRows,
  getAccountInvites,
} from '@/backoffice/components/pages/account/accountSubTabViewModels'

/**
 * Renders the Invites Sub Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const InvitesSubTab: React.FC = () => {
  const mockInvites = getAccountInvites()

  const columns = [
    { key: 'id', label: '🚩 ID', sortable: true },
    { key: 'invitedAccountId', label: '👤 Account ID', sortable: true },
    { key: 'displayName', label: '📛 Display Name', sortable: true },
    { key: 'status', label: '✓ Status', sortable: true, alignment: 'center' as const },
    { key: 'invitedAt', label: '🗓️ Invited', sortable: true },
    { key: 'firstPurchaseAt', label: '💰 First Purchase', sortable: true },
    { key: 'rewardEarned', label: '🎁 Reward', sortable: false },
  ]

  const data = getAccountInviteTableRows(mockInvites).map((invite) => ({
    id: invite.id,
    invitedAccountId: <span className='font-mono'>{invite.invitedAccountId}</span>,
    displayName: invite.displayName,
    status: <ModelBadge badge={invite.status} />,
    invitedAt: invite.invitedAt,
    firstPurchaseAt: invite.firstPurchaseAt,
    rewardEarned: invite.rewardEarned,
  }))

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>🎭 Invites ({mockInvites.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
      </CardContent>
    </Card>
  )
}
