/**
 * Account Backoffice navigation registry.
 *
 * Owns account tab IDs, sidebar order, defaults, and page renderer metadata.
 */

type AccountSpecialRenderer = 'generalInfo' | 'integrations' | 'influencer' | 'creator' | 'lottery' | 'avatars'

interface AccountSpecialTabDefinition {
  id: string
  label: string
  emoji: string
  renderer: AccountSpecialRenderer
  urlParam: string
}

interface AccountPlaceholderTabDefinition {
  id: string
  label: string
  emoji: string
  renderer: 'placeholder'
  description: string
  urlParam: string
}

type AccountTabDefinition = AccountSpecialTabDefinition | AccountPlaceholderTabDefinition
type AccountTabRegistry = readonly [AccountTabDefinition, ...AccountTabDefinition[]]

/**
 * Main account tabs from the Account Editor mock.
 */
export const accountMainTabs = [
  { id: 'GeneralInfo', label: 'General Info', emoji: '👤', renderer: 'generalInfo', urlParam: 'generalinfo' },
  {
    id: 'EliteProfile',
    label: 'Elite Profile',
    emoji: '🎟️',
    renderer: 'placeholder',
    description: 'VIP/Elite account profile module',
    urlParam: 'eliteprofile',
  },
  {
    id: 'FreeSpins',
    label: 'Free Spins',
    emoji: '🎰',
    renderer: 'placeholder',
    description: 'Free spins campaigns and usage',
    urlParam: 'freespins',
  },
  {
    id: 'Rewards',
    label: 'Rewards',
    emoji: '💸',
    renderer: 'placeholder',
    description: 'Account rewards and bonuses',
    urlParam: 'rewards',
  },
  {
    id: 'AMOECodes',
    label: 'AMOE Codes',
    emoji: '✉️',
    renderer: 'placeholder',
    description: 'Alternative Method of Entry codes',
    urlParam: 'amoecodes',
  },
  { id: 'Lottery', label: 'Lottery', emoji: '🎫', renderer: 'lottery', urlParam: 'lottery' },
  {
    id: 'Segmentation',
    label: 'Segmentation',
    emoji: '🎛️',
    renderer: 'placeholder',
    description: 'Account segmentation and targeting',
    urlParam: 'segmentation',
  },
  {
    id: 'Tags',
    label: 'Tags',
    emoji: '🔖',
    renderer: 'placeholder',
    description: 'Account tags for categorization',
    urlParam: 'tags',
  },
  {
    id: 'Comments',
    label: 'Comments',
    emoji: '💬',
    renderer: 'placeholder',
    description: 'Internal comments about this account',
    urlParam: 'comments',
  },
  {
    id: 'Settings',
    label: 'Settings',
    emoji: '⚙️',
    renderer: 'placeholder',
    description: 'Account settings and preferences',
    urlParam: 'settings',
  },
  {
    id: 'PlayerSafety',
    label: 'Player Safety',
    emoji: '🦺',
    renderer: 'placeholder',
    description: 'Self-exclusion and responsible gaming',
    urlParam: 'playersafety',
  },
  {
    id: 'Verifications',
    label: 'Verifications',
    emoji: '🍀',
    renderer: 'placeholder',
    description: 'KYC status and verification attempts',
    urlParam: 'verifications',
  },
  { id: 'Integrations', label: 'Integrations', emoji: '⚡', renderer: 'integrations', urlParam: 'integrations' },
  { id: 'Influencer', label: 'Influencer', emoji: '🤩', renderer: 'influencer', urlParam: 'influencer' },
  {
    id: 'GiveawayPrizes',
    label: 'Giveaway Prizes',
    emoji: '🎟️',
    renderer: 'placeholder',
    description: 'Influencer giveaway prizes',
    urlParam: 'giveawayprizes',
  },
  { id: 'Creator', label: 'Creator', emoji: '🎞️', renderer: 'creator', urlParam: 'creator' },
  { id: 'Avatars', label: 'Avatars', emoji: '🙂', renderer: 'avatars', urlParam: 'avatars' },
  {
    id: 'AccountEvents',
    label: 'Account Events',
    emoji: '💠',
    renderer: 'placeholder',
    description: 'Account event history',
    urlParam: 'accountevents',
  },
  {
    id: 'Popups',
    label: 'Popups',
    emoji: '🔔',
    renderer: 'placeholder',
    description: 'Popup notifications for this account',
    urlParam: 'popups',
  },
  {
    id: 'ApprovalRequests',
    label: 'Approval Requests',
    emoji: '✅',
    renderer: 'placeholder',
    description: 'Pending approval requests',
    urlParam: 'approvalrequests',
  },
] as const satisfies AccountTabRegistry

type AccountTab = (typeof accountMainTabs)[number]
type AccountPlaceholderTab = Extract<AccountTab, { renderer: 'placeholder' }>

/**
 * Main account tab IDs derived from the registry.
 */
export type AccountMainTab = AccountTab['id']

export type AccountMainTabUrlParam = AccountTab['urlParam']

export const accountMainTabUrlParams = accountMainTabs.map((tab) => tab.urlParam) as readonly AccountMainTabUrlParam[]

/**
 * Page renderer ownership categories for account tabs.
 */
export type AccountTabRenderer = AccountTab['renderer']

/**
 * Placeholder metadata for account tabs backed by generic placeholder pages.
 */
export type AccountPlaceholderDefinition = Pick<AccountPlaceholderTab, 'label' | 'emoji' | 'description'>

export interface AccountSidebarItem {
  id: AccountMainTab
  label: string
}

interface AccountSidebarGroupDefinition {
  type: 'group'
  id: string
  label: string
  items: readonly [AccountSidebarItem, ...AccountSidebarItem[]]
}

interface AccountSidebarStandaloneDefinition {
  type: 'standalone'
  id: string
  items: readonly [AccountSidebarItem, ...AccountSidebarItem[]]
}

type AccountSidebarSectionDefinition = AccountSidebarGroupDefinition | AccountSidebarStandaloneDefinition
type AccountSidebarRegistry = readonly [AccountSidebarSectionDefinition, ...AccountSidebarSectionDefinition[]]

/**
 * Account sidebar sections in visible order.
 */
export const accountSidebarSections = [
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
    items: [
      { id: 'Creator', label: 'Creator' },
      { id: 'Avatars', label: 'Avatars' },
      { id: 'ApprovalRequests', label: 'Approval Requests' },
      { id: 'AccountEvents', label: 'Events' },
      { id: 'Popups', label: 'Popups' },
    ],
  },
] as const satisfies AccountSidebarRegistry

/**
 * General Info sub-tabs from AccountGeneralInfoContainer.
 */
export const generalInfoSubTabs = [
  { id: 'Overview', label: 'Overview', emoji: '📜' },
  { id: 'Address', label: 'Address', emoji: '🏡' },
  { id: 'SignUpInfo', label: 'SignUp Info', shortLabel: 'SignUp', emoji: '🗺️' },
  { id: 'Invites', label: 'Invites', emoji: '🎭' },
  { id: 'InvitedBy', label: 'Invited By', shortLabel: 'Inviter', emoji: '✋' },
  { id: 'LinkedAccounts', label: 'Linked Accounts', shortLabel: 'Linked', emoji: '📌' },
] as const

/**
 * General Info sub-tab IDs derived from the registry.
 */
export type GeneralInfoSubTab = (typeof generalInfoSubTabs)[number]['id']

/**
 * Integrations sub-tabs from the Account Integrations mock.
 */
export const integrationsSubTabs = [
  { id: 'Zendesk', label: 'Zendesk', emoji: '❇️' },
  { id: 'TrustPilot', label: 'TrustPilot', emoji: '🌿' },
] as const

/**
 * Integration sub-tab IDs derived from the registry.
 */
export type IntegrationsSubTab = (typeof integrationsSubTabs)[number]['id']

/**
 * Default active account tab.
 */
export const defaultAccountMainTab = accountMainTabs[0].id

/**
 * Default General Info sub-tab.
 */
export const defaultGeneralInfoSubTab = generalInfoSubTabs[0].id

/**
 * Default Integrations sub-tab.
 */
export const defaultIntegrationsSubTab = integrationsSubTabs[0].id

const accountMainTabIds = new Set<AccountMainTab>(accountMainTabs.map((tab) => tab.id))
const generalInfoSubTabIds = new Set<GeneralInfoSubTab>(generalInfoSubTabs.map((tab) => tab.id))
const integrationsSubTabIds = new Set<IntegrationsSubTab>(integrationsSubTabs.map((tab) => tab.id))

/**
 * Maps account tabs to their visible labels.
 */
export const accountMainTabToLabel = Object.fromEntries(accountMainTabs.map((tab) => [tab.id, tab.label])) as Record<
  AccountMainTab,
  string
>

/**
 * Maps account tabs to page renderer ownership.
 */
export const accountTabToRenderer = Object.fromEntries(accountMainTabs.map((tab) => [tab.id, tab.renderer])) as Record<
  AccountMainTab,
  AccountTabRenderer
>

/**
 * Maps General Info sub-tabs to their visible labels.
 */
export const generalInfoSubTabToLabel = Object.fromEntries(
  generalInfoSubTabs.map((tab) => [tab.id, tab.label]),
) as Record<GeneralInfoSubTab, string>

/**
 * Maps Integrations sub-tabs to their visible labels.
 */
export const integrationsSubTabToLabel = Object.fromEntries(
  integrationsSubTabs.map((tab) => [tab.id, tab.label]),
) as Record<IntegrationsSubTab, string>

/**
 * Gets the visible label for an account tab.
 *
 * @param tab - Account tab ID.
 * @returns The tab label from the account registry.
 */
export const getAccountMainTabLabel = (tab: AccountMainTab): string => accountMainTabToLabel[tab]

/**
 * Gets the visible label for a General Info sub-tab.
 *
 * @param tab - General Info sub-tab ID.
 * @returns The sub-tab label from the account registry.
 */
export const getGeneralInfoSubTabLabel = (tab: GeneralInfoSubTab): string => generalInfoSubTabToLabel[tab]

/**
 * Gets the visible label for an Integrations sub-tab.
 *
 * @param tab - Integrations sub-tab ID.
 * @returns The sub-tab label from the account registry.
 */
export const getIntegrationsSubTabLabel = (tab: IntegrationsSubTab): string => integrationsSubTabToLabel[tab]

/**
 * Maps placeholder account tabs to generic placeholder metadata.
 */
export const accountPlaceholderDefinitions = Object.fromEntries(
  accountMainTabs
    .filter((tab): tab is AccountPlaceholderTab => tab.renderer === 'placeholder')
    .map((tab) => [tab.id, { label: tab.label, emoji: tab.emoji, description: tab.description }]),
) as Partial<Record<AccountMainTab, AccountPlaceholderDefinition>>

/**
 * Checks whether a runtime string is a known account tab ID.
 *
 * @param tab - Runtime tab ID.
 * @returns Whether the tab exists in the account navigation registry.
 */
export const isAccountMainTab = (tab: string): tab is AccountMainTab => accountMainTabIds.has(tab as AccountMainTab)

/**
 * Checks whether a runtime string is a known General Info sub-tab ID.
 *
 * @param tab - Runtime sub-tab ID.
 * @returns Whether the sub-tab exists in the General Info registry.
 */
export const isGeneralInfoSubTab = (tab: string): tab is GeneralInfoSubTab =>
  generalInfoSubTabIds.has(tab as GeneralInfoSubTab)

/**
 * Checks whether a runtime string is a known Integrations sub-tab ID.
 *
 * @param tab - Runtime sub-tab ID.
 * @returns Whether the sub-tab exists in the Integrations registry.
 */
export const isIntegrationsSubTab = (tab: string): tab is IntegrationsSubTab =>
  integrationsSubTabIds.has(tab as IntegrationsSubTab)
