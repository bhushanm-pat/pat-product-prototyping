import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  accountMainTabs,
  accountMainTabToLabel,
  accountSidebarSections,
  accountTabToRenderer,
  defaultAccountMainTab,
  defaultGeneralInfoSubTab,
  defaultIntegrationsSubTab,
  generalInfoSubTabs,
  generalInfoSubTabToLabel,
  getAccountMainTabLabel,
  getGeneralInfoSubTabLabel,
  getIntegrationsSubTabLabel,
  integrationsSubTabs,
  integrationsSubTabToLabel,
  isAccountMainTab,
  isGeneralInfoSubTab,
  isIntegrationsSubTab,
} from '@/backoffice/config/accountNavigation'
import { BO_ACCOUNT_TAB_PARAM_TO_TAB, getBoAccountTabParam } from '@/backoffice/config/accountUrlParams'
import { AccountContentRouter } from '@/backoffice/components/pages/account/AccountContentRouter'
import { useBoAccountNavigationStore } from '@/backoffice/stores/boAccountNavigationStore'
import { isBoAccountTabId } from '@/utils/urlParams'

const resetAccountNavigationStore = () => {
  useBoAccountNavigationStore.setState({
    activeTab: defaultAccountMainTab,
    generalInfoSubTab: defaultGeneralInfoSubTab,
    integrationsSubTab: defaultIntegrationsSubTab,
    accountId: '12847563',
  })
}

describe('accountNavigation registry', () => {
  afterEach(() => {
    resetAccountNavigationStore()
  })

  it('preserves account sidebar order and exposes all routeable tabs', () => {
    expect(
      accountSidebarSections.map((section) => ({
        type: section.type,
        id: section.id,
        label: section.type === 'group' ? section.label : null,
        items: section.items.map((item) => ({ id: item.id, label: item.label })),
      })),
    ).toEqual([
      {
        type: 'group',
        id: 'general-info',
        label: 'General Info',
        items: [
          { id: 'GeneralInfo', label: 'Details' },
          { id: 'EliteProfile', label: 'Elite Account' },
          { id: 'Comments', label: 'Comments' },
          { id: 'Rewards', label: 'Rewards' },
          { id: 'AMOECodes', label: 'AMOE Codes' },
          { id: 'Lottery', label: 'Lottery' },
          { id: 'FreeSpins', label: 'Free Spins' },
          { id: 'Segmentation', label: 'Segmentation' },
          { id: 'Tags', label: 'Tags' },
          { id: 'PlayerSafety', label: 'Player Safety' },
          { id: 'Settings', label: 'Controls' },
        ],
      },
      {
        type: 'group',
        id: 'kyc-verification',
        label: 'KYC Verification',
        items: [{ id: 'Verifications', label: 'Status & Attempts' }],
      },
      {
        type: 'group',
        id: 'influencer',
        label: 'Influencer',
        items: [
          { id: 'Influencer', label: 'Main Info' },
          { id: 'GiveawayPrizes', label: 'Giveaway Prizes' },
        ],
      },
      {
        type: 'group',
        id: 'integrations',
        label: 'Integrations',
        items: [{ id: 'Integrations', label: 'Zendesk' }],
      },
      {
        type: 'standalone',
        id: 'top-level',
        label: null,
        items: [
          { id: 'Creator', label: 'Creator' },
          { id: 'Avatars', label: 'Avatars' },
          { id: 'ApprovalRequests', label: 'Approval Requests' },
          { id: 'AccountEvents', label: 'Events' },
          { id: 'Popups', label: 'Popups' },
        ],
      },
    ])

    const sidebarIds = accountSidebarSections.flatMap((section) => section.items.map((item) => item.id))
    const tabIds = accountMainTabs.map((tab) => tab.id)

    expect(new Set(sidebarIds)).toEqual(new Set(tabIds))
  })

  it('derives defaults, renderer ownership, and runtime guard from the registry', () => {
    expect(defaultAccountMainTab).toBe('GeneralInfo')
    expect(defaultGeneralInfoSubTab).toBe('Overview')
    expect(defaultIntegrationsSubTab).toBe('Zendesk')
    expect(isAccountMainTab('Lottery')).toBe(true)
    expect(isAccountMainTab('MissingAccountTab')).toBe(false)
    expect(isGeneralInfoSubTab('Address')).toBe(true)
    expect(isGeneralInfoSubTab('MissingGeneralInfoSubTab')).toBe(false)
    expect(isIntegrationsSubTab('TrustPilot')).toBe(true)
    expect(isIntegrationsSubTab('MissingIntegrationsSubTab')).toBe(false)
    expect(accountTabToRenderer['Lottery']).toBe('lottery')
    expect(accountTabToRenderer['Popups']).toBe('placeholder')

    for (const tab of accountMainTabs) {
      expect(accountMainTabToLabel[tab.id]).toBe(tab.label)
      expect(getAccountMainTabLabel(tab.id)).toBe(tab.label)
      expect(isBoAccountTabId(tab.urlParam)).toBe(true)
      expect(BO_ACCOUNT_TAB_PARAM_TO_TAB[tab.urlParam]).toBe(tab.id)
      expect(getBoAccountTabParam(tab.id)).toBe(tab.urlParam)
    }

    for (const tab of generalInfoSubTabs) {
      expect(generalInfoSubTabToLabel[tab.id]).toBe(tab.label)
      expect(getGeneralInfoSubTabLabel(tab.id)).toBe(tab.label)
    }

    for (const tab of integrationsSubTabs) {
      expect(integrationsSubTabToLabel[tab.id]).toBe(tab.label)
      expect(getIntegrationsSubTabLabel(tab.id)).toBe(tab.label)
    }
  })

  it('uses registry defaults in the account navigation store', () => {
    useBoAccountNavigationStore.getState().setActiveTab('Lottery')
    useBoAccountNavigationStore.getState().setGeneralInfoSubTab('Address')
    useBoAccountNavigationStore.getState().setIntegrationsSubTab('TrustPilot')

    useBoAccountNavigationStore.getState().reset()

    expect(useBoAccountNavigationStore.getState()).toMatchObject({
      activeTab: defaultAccountMainTab,
      generalInfoSubTab: defaultGeneralInfoSubTab,
      integrationsSubTab: defaultIntegrationsSubTab,
    })
  })

  it('renders Lottery and Popups tabs through AccountContentRouter', () => {
    useBoAccountNavigationStore.setState({ activeTab: 'Lottery', accountId: 'ACC-10001' })
    const { rerender } = render(<AccountContentRouter />)

    expect(screen.getByText('Lotteries')).toBeInTheDocument()

    useBoAccountNavigationStore.setState({ activeTab: 'Popups' })
    rerender(<AccountContentRouter />)

    expect(screen.getByText('🔔 Popups')).toBeInTheDocument()
    expect(screen.getByText('Popup notifications for this account')).toBeInTheDocument()
  })
})
