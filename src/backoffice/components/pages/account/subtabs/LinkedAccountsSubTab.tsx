import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, Table, ModelBadge } from '@/backoffice/components/ui'
import {
  getLinkedAccountTableRows,
  getLinkedAccounts,
} from '@/backoffice/components/pages/account/accountSubTabViewModels'

/**
 * Renders the Linked Accounts Sub Tab mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LinkedAccountsSubTab: React.FC = () => {
  const mockLinkedAccounts = getLinkedAccounts()

  const columns = [
    { key: 'id', label: '🚩 ID', sortable: true },
    { key: 'linkedAccountId', label: '👤 Account ID', sortable: true },
    { key: 'displayName', label: '📛 Display Name', sortable: true },
    { key: 'linkType', label: '🔗 Link Type', sortable: true },
    { key: 'linkReason', label: '📝 Reason', sortable: false },
    { key: 'status', label: '✓ Status', sortable: true, alignment: 'center' as const },
    { key: 'linkedAt', label: '🗓️ Linked', sortable: true },
  ]

  const data = getLinkedAccountTableRows(mockLinkedAccounts).map((link) => ({
    id: link.id,
    linkedAccountId: <span className='font-mono'>{link.linkedAccountId}</span>,
    displayName: link.displayName,
    linkType: <ModelBadge badge={link.linkType} />,
    linkReason: <span className='text-xs text-bo-text-secondary'>{link.linkReason}</span>,
    status: <ModelBadge badge={link.status} />,
    linkedAt: link.linkedAt,
  }))

  return (
    <Card>
      <CardHeader variant='gradient-blue'>
        <CardTitle>📌 Linked Accounts ({mockLinkedAccounts.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {mockLinkedAccounts.length > 0 ? (
          <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
        ) : (
          <div className='flex flex-col items-center justify-center py-8 text-center'>
            <p className='text-sm text-bo-text-secondary'>No linked accounts found.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
