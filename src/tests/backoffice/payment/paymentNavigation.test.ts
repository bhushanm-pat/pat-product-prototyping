import { afterEach, describe, expect, it } from 'vitest'
import {
  defaultPaymentExpandedGroups,
  defaultPaymentFeatureGroup,
  defaultPaymentFeatureView,
  getPaymentFeatureViewLabel,
  isPaymentFeatureView,
  paymentNavigationSections,
  paymentSidebarSections,
  paymentViewToGroup,
  paymentViewToLabels,
  paymentViewToRenderer,
  type PaymentFeatureGroup,
} from '@/backoffice/config/paymentNavigation'
import { useBoPaymentNavigationStore } from '@/backoffice/stores/boPaymentNavigationStore'

const resetPaymentNavigationStore = () => {
  useBoPaymentNavigationStore.setState({
    expandedGroups: new Set<PaymentFeatureGroup>(defaultPaymentExpandedGroups),
    activeView: defaultPaymentFeatureView,
  })
}

describe('paymentNavigation registry', () => {
  afterEach(() => {
    resetPaymentNavigationStore()
  })

  it('preserves payment sidebar order, labels, and section layout', () => {
    expect(
      paymentSidebarSections.map((section) => ({
        type: section.type,
        id: section.id,
        label: section.label ?? null,
        items: section.items.map((item) => ({ id: item.id, label: item.label })),
      })),
    ).toEqual([
      {
        type: 'standalone',
        id: 'offer-templates',
        label: 'Offer Templates',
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
        label: null,
        items: [{ id: 'PurchaseOrdersView', label: 'Purchase Orders' }],
      },
      {
        type: 'group',
        id: 'redemption-queues',
        label: 'Redemption Queues',
        items: [
          { id: 'RiskRedemptionView', label: 'Risk Redemption Queue' },
          { id: 'PaymentRedemptionView', label: 'Payment Redemption Queue' },
          { id: 'ManualConfirmRedemptionView', label: 'Manual Confirm Queue' },
        ],
      },
      {
        type: 'standalone',
        id: 'mass-update-rtp',
        label: null,
        items: [{ id: 'UpdateAccountRTPView', label: 'Mass Update RTP' }],
      },
      {
        type: 'group',
        id: 'reprocess-redeems',
        label: 'Reprocess Redeems',
        items: [{ id: 'UpdateACHProviderView', label: 'Update ACH Provider' }],
      },
      {
        type: 'group',
        id: 'transaction-rules',
        label: 'Transaction Rules',
        items: [
          { id: 'TransactionLimitsView', label: 'Transaction Limits' },
          { id: 'RedeemPolicyView', label: 'Redeem Policy' },
          { id: 'CurrencyRateView', label: 'Currency Rate' },
        ],
      },
      {
        type: 'standalone',
        id: 'dynamic-3ds-checks',
        label: null,
        items: [{ id: 'Dynamic3dsCheckView', label: 'Dynamic 3DS Checks' }],
      },
      {
        type: 'standalone',
        id: 'mass-update-account-3ds',
        label: null,
        items: [{ id: 'MassUpdateAccount3dsView', label: 'Mass Update 3DS' }],
      },
      {
        type: 'standalone',
        id: 'blacklist',
        label: null,
        items: [{ id: 'BlacklistView', label: 'Blacklist' }],
      },
      {
        type: 'standalone',
        id: 'deposit-bonus',
        label: null,
        items: [{ id: 'DepositBonusView', label: 'Deposit Bonus' }],
      },
      {
        type: 'standalone',
        id: 'send-email',
        label: null,
        items: [{ id: 'SendEmailView', label: 'Send Email' }],
      },
      {
        type: 'standalone',
        id: 'payment-events',
        label: null,
        items: [{ id: 'PaymentEventsView', label: 'Events' }],
      },
    ])
  })

  it('derives defaults, parent groups, renderers, and runtime guard from every registry item', () => {
    const viewIds = paymentNavigationSections.flatMap((section) => section.items.map((item) => item.id))

    expect(defaultPaymentFeatureView).toBe('OfferTemplateView')
    expect(defaultPaymentFeatureGroup).toBeNull()
    expect(defaultPaymentExpandedGroups).toEqual([])
    expect(new Set(viewIds).size).toBe(viewIds.length)
    expect(isPaymentFeatureView('OfferTemplateView')).toBe(true)
    expect(isPaymentFeatureView('MissingPaymentView')).toBe(false)

    for (const section of paymentNavigationSections) {
      for (const item of section.items) {
        expect(paymentViewToRenderer[item.id]).toBe(section.renderer)
        expect(paymentViewToGroup[item.id]).toBe(section.type === 'group' ? section.id : undefined)
        expect(paymentViewToLabels[item.id].itemLabel).toBe(item.label)
        expect(getPaymentFeatureViewLabel(item.id)).toBe(paymentViewToLabels[item.id].displayLabel)
      }
    }
  })

  it('expands only the selected view parent group in the payment store', () => {
    useBoPaymentNavigationStore.getState().setActiveView('RoutingRuleView')

    expect(useBoPaymentNavigationStore.getState().activeView).toBe('RoutingRuleView')
    expect([...useBoPaymentNavigationStore.getState().expandedGroups]).toEqual(['payment-providers'])

    useBoPaymentNavigationStore.getState().setActiveView('PurchaseOrdersView')

    expect(useBoPaymentNavigationStore.getState().activeView).toBe('PurchaseOrdersView')
    expect([...useBoPaymentNavigationStore.getState().expandedGroups]).toEqual([])

    useBoPaymentNavigationStore.getState().setActiveView('CurrencyRateView')

    expect(useBoPaymentNavigationStore.getState().activeView).toBe('CurrencyRateView')
    expect([...useBoPaymentNavigationStore.getState().expandedGroups]).toEqual(['transaction-rules'])
  })
})
