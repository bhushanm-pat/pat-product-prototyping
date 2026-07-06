/**
 * Payment Backoffice navigation registry.
 *
 * Owns sidebar order, labels, grouped vs standalone sections, defaults, parent groups, and page renderer ownership.
 */

/**
 * Page renderer ownership categories for payment feature views.
 */
export type PaymentViewRenderer =
  | 'offerTemplates'
  | 'paymentProviders'
  | 'purchaseOrders'
  | 'redemptionQueues'
  | 'accountSettings'
  | 'reprocessRedeems'
  | 'transactionRules'
  | 'security'
  | 'blacklist'
  | 'depositBonus'
  | 'sendEmail'
  | 'paymentEvents'

interface PaymentNavigationItemDefinition {
  id: string
  label: string
}

interface PaymentStandaloneSectionDefinition {
  type: 'standalone'
  id: string
  label?: string
  renderer: PaymentViewRenderer
  items: readonly [PaymentNavigationItemDefinition, ...PaymentNavigationItemDefinition[]]
}

interface PaymentNavigationGroupDefinition {
  type: 'group'
  id: string
  label: string
  renderer: PaymentViewRenderer
  items: readonly [PaymentNavigationItemDefinition, ...PaymentNavigationItemDefinition[]]
}

type PaymentNavigationSectionDefinition = PaymentStandaloneSectionDefinition | PaymentNavigationGroupDefinition
type PaymentNavigationRegistry = readonly [PaymentNavigationSectionDefinition, ...PaymentNavigationSectionDefinition[]]

/**
 * Single source of truth for Payment Backoffice feature navigation.
 *
 * Section order matches the sidebar order. Each section owns its page renderer kind, inherited by its views.
 */
export const paymentNavigationSections = [
  {
    type: 'standalone',
    id: 'offer-templates',
    label: 'Offer Templates',
    renderer: 'offerTemplates',
    items: [
      { id: 'OfferTemplateView', label: 'Offer Templates' },
      { id: 'UploadOfferTemplatesView', label: 'Bulk Upload Templates' },
      { id: 'ApproveOfferTemplatesView', label: 'Approve Templates' },
      { id: 'OfferRewardTriggersView', label: 'Offer Triggers' },
    ],
  },
  {
    type: 'group',
    id: 'payment-providers',
    label: 'Payment Providers',
    renderer: 'paymentProviders',
    items: [
      { id: 'ProviderView', label: 'Providers' },
      { id: 'VolumeAllocationView', label: 'Volume Allocation' },
      { id: 'RoutingErrorView', label: 'Routing Errors' },
      { id: 'RoutingRuleView', label: 'Routing Rules' },
      { id: 'RescueProvidersView', label: 'Rescue Providers' },
      { id: 'ErrorMappingView', label: 'Error Mapping' },
      { id: 'ProviderSecretView', label: 'Secret Manager' },
    ],
  },
  {
    type: 'standalone',
    id: 'purchase-orders',
    renderer: 'purchaseOrders',
    items: [{ id: 'PurchaseOrdersView', label: 'Purchase Orders' }],
  },
  {
    type: 'group',
    id: 'redemption-queues',
    label: 'Redemption Queues',
    renderer: 'redemptionQueues',
    items: [
      { id: 'RiskRedemptionView', label: 'Risk Redemption Queue' },
      { id: 'PaymentRedemptionView', label: 'Payment Redemption Queue' },
      { id: 'ManualConfirmRedemptionView', label: 'Manual Confirm Queue' },
    ],
  },
  {
    type: 'standalone',
    id: 'mass-update-rtp',
    renderer: 'accountSettings',
    items: [{ id: 'UpdateAccountRTPView', label: 'Mass Update RTP' }],
  },
  {
    type: 'group',
    id: 'reprocess-redeems',
    label: 'Reprocess Redeems',
    renderer: 'reprocessRedeems',
    items: [{ id: 'UpdateACHProviderView', label: 'Update ACH Provider' }],
  },
  {
    type: 'group',
    id: 'transaction-rules',
    label: 'Transaction Rules',
    renderer: 'transactionRules',
    items: [
      { id: 'TransactionLimitsView', label: 'Transaction Limits' },
      { id: 'RedeemPolicyView', label: 'Redeem Policy' },
      { id: 'CurrencyRateView', label: 'Currency Rate' },
    ],
  },
  {
    type: 'standalone',
    id: 'dynamic-3ds-checks',
    renderer: 'security',
    items: [{ id: 'Dynamic3dsCheckView', label: 'Dynamic 3DS Checks' }],
  },
  {
    type: 'standalone',
    id: 'mass-update-account-3ds',
    renderer: 'security',
    items: [{ id: 'MassUpdateAccount3dsView', label: 'Mass Update 3DS' }],
  },
  {
    type: 'standalone',
    id: 'blacklist',
    renderer: 'blacklist',
    items: [{ id: 'BlacklistView', label: 'Blacklist' }],
  },
  {
    type: 'standalone',
    id: 'deposit-bonus',
    renderer: 'depositBonus',
    items: [{ id: 'DepositBonusView', label: 'Deposit Bonus' }],
  },
  {
    type: 'standalone',
    id: 'send-email',
    renderer: 'sendEmail',
    items: [{ id: 'SendEmailView', label: 'Send Email' }],
  },
  {
    type: 'standalone',
    id: 'payment-events',
    renderer: 'paymentEvents',
    items: [{ id: 'PaymentEventsView', label: 'Events' }],
  },
] as const satisfies PaymentNavigationRegistry

type PaymentNavigationSection = (typeof paymentNavigationSections)[number]
type PaymentNavigationGroup = Extract<PaymentNavigationSection, { type: 'group' }>

/**
 * Payment sidebar group IDs derived from expandable registry sections.
 */
export type PaymentFeatureGroup = PaymentNavigationGroup['id']

/**
 * Payment feature view IDs derived from registry items.
 */
export type PaymentFeatureView = PaymentNavigationSection['items'][number]['id']

/**
 * Sidebar item model derived from payment registry items.
 */
export interface PaymentSidebarItem {
  id: PaymentFeatureView
  label: string
}

export interface PaymentFeatureViewLabels {
  itemLabel: string
  sectionLabel: string | null
  displayLabel: string
}

/**
 * Sidebar standalone section model derived from payment registry sections.
 */
export interface PaymentSidebarStandaloneSection {
  type: 'standalone'
  id: string
  label?: string
  items: PaymentSidebarItem[]
}

/**
 * Sidebar group model derived from payment registry groups.
 */
export interface PaymentSidebarGroup {
  type: 'group'
  id: PaymentFeatureGroup
  label: string
  items: PaymentSidebarItem[]
}

/**
 * Sidebar section model derived from the payment registry.
 */
export type PaymentSidebarSection = PaymentSidebarStandaloneSection | PaymentSidebarGroup

const createSidebarItems = (items: PaymentNavigationSection['items']): PaymentSidebarItem[] =>
  items.map((item) => ({ id: item.id, label: item.label }))

const createViewMap = <Value>(
  getValue: (section: PaymentNavigationSection) => Value,
): Record<PaymentFeatureView, Value> =>
  Object.fromEntries(
    paymentNavigationSections.flatMap((section) => section.items.map((item) => [item.id, getValue(section)])),
  ) as Record<PaymentFeatureView, Value>

const createViewToGroupMap = (): Partial<Record<PaymentFeatureView, PaymentFeatureGroup>> =>
  Object.fromEntries(
    paymentNavigationSections.flatMap((section) => {
      if (section.type !== 'group') {
        return []
      }

      return section.items.map((item) => [item.id, section.id])
    }),
  )

const createViewLabelsMap = (): Record<PaymentFeatureView, PaymentFeatureViewLabels> =>
  Object.fromEntries(
    paymentNavigationSections.flatMap((section) => {
      const sectionLabel = 'label' in section ? section.label : null

      return section.items.map((item) => {
        const displayLabel =
          sectionLabel !== null && sectionLabel !== item.label ? `${sectionLabel} · ${item.label}` : item.label

        return [item.id, { itemLabel: item.label, sectionLabel, displayLabel }]
      })
    }),
  ) as Record<PaymentFeatureView, PaymentFeatureViewLabels>

/**
 * Default active payment feature view.
 */
export const defaultPaymentFeatureView = paymentNavigationSections[0].items[0].id

/**
 * Maps each payment feature view to its expandable parent sidebar group when one exists.
 */
export const paymentViewToGroup = createViewToGroupMap()

/**
 * Default expanded payment group, or null when the default view is standalone.
 */
export const defaultPaymentFeatureGroup = paymentViewToGroup[defaultPaymentFeatureView] ?? null

/**
 * Default expanded payment groups derived from the default view parent.
 */
export const defaultPaymentExpandedGroups: readonly PaymentFeatureGroup[] =
  defaultPaymentFeatureGroup === null ? [] : [defaultPaymentFeatureGroup]

/**
 * Maps each payment feature view to the page renderer kind that owns it.
 */
export const paymentViewToRenderer = createViewMap((section) => section.renderer)

/**
 * Display labels for every payment feature view.
 */
export const paymentViewToLabels = createViewLabelsMap()

/**
 * Gets the scenario/display label for a payment feature view.
 *
 * @param view - Payment feature view ID.
 * @returns The display label, including the parent section when useful.
 */
export const getPaymentFeatureViewLabel = (view: PaymentFeatureView): string => paymentViewToLabels[view].displayLabel

/**
 * Sidebar-ready payment navigation sections derived from the registry.
 */
export const paymentSidebarSections: PaymentSidebarSection[] = paymentNavigationSections.map((section) => {
  const items = createSidebarItems(section.items)

  if (section.type === 'group') {
    return {
      type: section.type,
      id: section.id,
      label: section.label,
      items,
    }
  }

  if (!('label' in section)) {
    return {
      type: section.type,
      id: section.id,
      items,
    }
  }

  return {
    type: section.type,
    id: section.id,
    label: section.label,
    items,
  }
})

const paymentFeatureViewIds = new Set<PaymentFeatureView>(
  paymentNavigationSections.flatMap((section) => section.items.map((item) => item.id)),
)

/**
 * Checks whether a runtime string is a known payment feature view ID.
 *
 * @param view - Runtime view ID.
 * @returns Whether the view exists in the payment navigation registry.
 */
export const isPaymentFeatureView = (view: string): view is PaymentFeatureView =>
  paymentFeatureViewIds.has(view as PaymentFeatureView)
