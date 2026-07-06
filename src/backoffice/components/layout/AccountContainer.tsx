/**
 * AccountContainer Component
 * Main layout wrapper for the Account category in the Backoffice mock.
 * Uses full viewport (below demo-ui topbar) with [data-bo] scoping for styles.
 *
 * BOLayout owns the shared header and category-aware sidebar.
 */

import React from 'react'
import { AccountContentRouter } from '@/backoffice/components/pages/account/AccountContentRouter'
import { BOLayout } from '@/backoffice/components/layout/BOLayout'

/**
 * Wraps all backoffice Account content with the shared BO layout.
 */
export const AccountContainer: React.FC = () => {
  return (
    <BOLayout>
      <AccountContentRouter />
    </BOLayout>
  )
}
