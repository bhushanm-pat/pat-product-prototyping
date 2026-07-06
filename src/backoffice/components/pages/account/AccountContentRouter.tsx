/**
 * AccountContentRouter Component
 * Routes the main content area based on active tab.
 * Tab names match the AccountMainTab type from boAccountNavigationStore.
 *
 * Based on actual Retool AccountEditor MainContainer view tabs.
 */

import React, { type ComponentType } from 'react'
import {
  accountPlaceholderDefinitions,
  accountTabToRenderer,
  isAccountMainTab,
  type AccountMainTab,
  type AccountTabRenderer,
} from '@/backoffice/config/accountNavigation'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { AccountAvatarsPage } from '@/backoffice/components/pages/account/AccountAvatarsPage'
import { AccountCreatorPage } from '@/backoffice/components/pages/account/AccountCreatorPage'
import { AccountGeneralInfoPage } from '@/backoffice/components/pages/account/AccountGeneralInfoPage'
import { AccountInfluencerPage } from '@/backoffice/components/pages/account/AccountInfluencerPage'
import { AccountIntegrationsPage } from '@/backoffice/components/pages/account/AccountIntegrationsPage'
import { AccountLotteryPage } from '@/backoffice/components/pages/account/AccountLotteryPage'
import { AccountPlaceholderPage } from '@/backoffice/components/pages/account/AccountPlaceholderPage'

/**
 * Maps each account renderer ownership kind to its page component.
 */
const accountRendererComponentMap: Record<Exclude<AccountTabRenderer, 'placeholder'>, ComponentType> = {
  generalInfo: AccountGeneralInfoPage,
  integrations: AccountIntegrationsPage,
  influencer: AccountInfluencerPage,
  creator: AccountCreatorPage,
  lottery: AccountLotteryPage,
  avatars: AccountAvatarsPage,
}

const getAccountTabRenderer = (tab: string): AccountTabRenderer | undefined => {
  if (!isAccountMainTab(tab)) {
    return undefined
  }

  return accountTabToRenderer[tab]
}

/**
 * Renders the appropriate page based on the current tab selection
 */
export const AccountContentRouter: React.FC = () => {
  const { activeTab } = useBoAccountNavigation()

  return <TabRenderer tab={activeTab} />
}

/** Renders the correct page component based on tab */
const TabRenderer: React.FC<{ tab: AccountMainTab }> = ({ tab }) => {
  const renderer = getAccountTabRenderer(tab)

  if (renderer === undefined) {
    return <UnknownAccountTabFallback tab={tab} />
  }

  if (renderer === 'placeholder') {
    const placeholder = accountPlaceholderDefinitions[tab]

    if (placeholder === undefined) {
      return <UnknownAccountTabFallback tab={tab} />
    }

    return (
      <AccountPlaceholderPage
        title={placeholder.label}
        description={placeholder.description}
        emoji={placeholder.emoji}
      />
    )
  }

  const PageComponent = accountRendererComponentMap[renderer]

  return <PageComponent />
}

const UnknownAccountTabFallback: React.FC<{ tab: string }> = ({ tab }) => {
  return (
    <div className='flex flex-col items-center justify-center p-8 text-center'>
      <p className='text-bo-text-secondary'>Unknown tab: {tab}</p>
    </div>
  )
}
