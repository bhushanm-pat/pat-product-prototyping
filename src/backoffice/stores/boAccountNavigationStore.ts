/**
 * BO Account Navigation Store
 * Manages navigation state for the Account Editor mock.
 * Matches actual Retool MainContainer tabs structure.
 *
 * Key tabs from production:
 * - 👤 General Info (has sub-tabs: Overview, Address, SignUp Info, Invites, Invited By, Linked Accounts)
 * - 🎟️ Elite Profile
 * - 🎰 Free Spins
 * - 💸 Rewards
 * - ✉️ AMOE Codes
 * - 🎛️ Segmentation
 * - 🔖 Tags
 * - 💬 Comments
 * - ⚙️ Settings
 * - 🦺 Player Safety
 * - 🍀 Verifications
 * - ⚡ Integrations (has sub-tabs: Zendesk, TrustPilot)
 * - 🤩 Influencer
 * - 🎟️ Giveaway Prizes
 * - 🎞️ Creator
 * - 💠 Account Events
 * - 🔔 Popups
 * - ✅ Approval Requests
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  accountMainTabs,
  defaultAccountMainTab,
  defaultGeneralInfoSubTab,
  defaultIntegrationsSubTab,
  generalInfoSubTabs,
  integrationsSubTabs,
} from '@/backoffice/config/accountNavigation'
import type { AccountMainTab, GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'

export type { AccountMainTab, GeneralInfoSubTab, IntegrationsSubTab } from '@/backoffice/config/accountNavigation'

interface AccountNavigationState {
  /** Main tab selection */
  activeTab: AccountMainTab
  setActiveTab: (tab: AccountMainTab) => void

  /** General Info sub-tab */
  generalInfoSubTab: GeneralInfoSubTab
  setGeneralInfoSubTab: (tab: GeneralInfoSubTab) => void

  /** Integrations sub-tab */
  integrationsSubTab: IntegrationsSubTab
  setIntegrationsSubTab: (tab: IntegrationsSubTab) => void

  /** Account context */
  accountId: string | null
  setAccountId: (id: string | null) => void

  /** Reset navigation to default state */
  reset: () => void
}

/**
 * Account navigation store for tab-based navigation
 */
export const useBoAccountNavigationStore = create<AccountNavigationState>((set) => ({
  // Default to General Info tab
  activeTab: defaultAccountMainTab,
  setActiveTab: (tab) => {
    set({ activeTab: tab })
  },

  // Default to Overview sub-tab in General Info
  generalInfoSubTab: defaultGeneralInfoSubTab,
  setGeneralInfoSubTab: (tab) => {
    set({ generalInfoSubTab: tab })
  },

  // Default to Zendesk in Integrations
  integrationsSubTab: defaultIntegrationsSubTab,
  setIntegrationsSubTab: (tab) => {
    set({ integrationsSubTab: tab })
  },

  // Account context
  accountId: '12847563', // Default mock account ID
  setAccountId: (id) => {
    set({ accountId: id })
  },

  // Reset
  reset: () => {
    set({
      activeTab: defaultAccountMainTab,
      generalInfoSubTab: defaultGeneralInfoSubTab,
      integrationsSubTab: defaultIntegrationsSubTab,
    })
  },
}))

/**
 * Hook to select account navigation state with shallow comparison
 */
export const useBoAccountNavigation = () =>
  useBoAccountNavigationStore(
    useShallow((state) => ({
      activeTab: state.activeTab,
      setActiveTab: state.setActiveTab,
      generalInfoSubTab: state.generalInfoSubTab,
      setGeneralInfoSubTab: state.setGeneralInfoSubTab,
      integrationsSubTab: state.integrationsSubTab,
      setIntegrationsSubTab: state.setIntegrationsSubTab,
      accountId: state.accountId,
      setAccountId: state.setAccountId,
      reset: state.reset,
    })),
  )

/**
 * Tab configuration with labels and emojis matching Retool
 */
export const ACCOUNT_MAIN_TABS = accountMainTabs

/**
 * General Info sub-tabs configuration
 */
export const GENERAL_INFO_SUB_TABS = generalInfoSubTabs

/**
 * Integrations sub-tabs configuration
 */
export const INTEGRATIONS_SUB_TABS = integrationsSubTabs
