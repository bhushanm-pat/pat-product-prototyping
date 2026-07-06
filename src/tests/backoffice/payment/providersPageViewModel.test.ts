import { describe, expect, it } from 'vitest'
import {
  MOCK_ERROR_MAPPINGS,
  MOCK_PROVIDER_SECRETS,
  MOCK_PROVIDERS,
  MOCK_RESCUE_PROVIDERS,
  MOCK_ROUTING_ERRORS,
  MOCK_ROUTING_RULES,
  MOCK_VOLUME_ALLOCATIONS,
} from '@/backoffice/data'
import type {
  ErrorMapping,
  PaymentProvider,
  ProviderSecret,
  RescueProviderSettings,
  RoutingError,
  RoutingRule,
  VolumeAllocation,
} from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_ERROR_MAPPING_FILTERS,
  DEFAULT_PROVIDER_FILTERS,
  DEFAULT_VOLUME_FILTERS,
  filterErrorMappings,
  filterProviders,
  filterVolumeAllocations,
  getErrorMappingRows,
  getProviderRows,
  getProviderSecretRows,
  getProviderTypeBadge,
  getRescueProviderRows,
  getRoutingErrorRows,
  getRoutingRuleRows,
  getVolumeAllocationRows,
} from '@/backoffice/components/pages/payment/view-models/providersPageViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseProvider = first(MOCK_PROVIDERS, 'provider')
const baseVolumeAllocation = first(MOCK_VOLUME_ALLOCATIONS, 'volumeAllocation')
const baseErrorMapping = first(MOCK_ERROR_MAPPINGS, 'errorMapping')
const baseRoutingError = first(MOCK_ROUTING_ERRORS, 'routingError')
const baseRoutingRule = first(MOCK_ROUTING_RULES, 'routingRule')
const baseRescueProvider = first(MOCK_RESCUE_PROVIDERS, 'rescueProvider')
const baseSecret = first(MOCK_PROVIDER_SECRETS, 'providerSecret')

const makeProvider = (overrides: Partial<PaymentProvider>): PaymentProvider => ({
  ...baseProvider,
  id: overrides.id ?? baseProvider.id,
  code: overrides.code ?? baseProvider.code,
  type: overrides.type ?? baseProvider.type,
  displayName: 'displayName' in overrides ? (overrides.displayName ?? null) : baseProvider.displayName,
  active: overrides.active ?? baseProvider.active,
  paymentMode: 'paymentMode' in overrides ? (overrides.paymentMode ?? null) : baseProvider.paymentMode,
  countries: 'countries' in overrides ? (overrides.countries ?? null) : baseProvider.countries,
})

const makeVolumeAllocation = (overrides: Partial<VolumeAllocation>): VolumeAllocation => ({
  ...baseVolumeAllocation,
  id: overrides.id ?? baseVolumeAllocation.id,
  provider: overrides.provider ?? baseVolumeAllocation.provider,
  country: 'country' in overrides ? (overrides.country ?? null) : baseVolumeAllocation.country,
  currency: 'currency' in overrides ? (overrides.currency ?? null) : baseVolumeAllocation.currency,
  allocation: overrides.allocation ?? baseVolumeAllocation.allocation,
  paymentMode: 'paymentMode' in overrides ? (overrides.paymentMode ?? null) : baseVolumeAllocation.paymentMode,
})

const makeErrorMapping = (overrides: Partial<ErrorMapping>): ErrorMapping => ({
  ...baseErrorMapping,
  id: overrides.id ?? baseErrorMapping.id,
  errorCode: overrides.errorCode ?? baseErrorMapping.errorCode,
  mappedErrorCode:
    'mappedErrorCode' in overrides ? (overrides.mappedErrorCode ?? null) : baseErrorMapping.mappedErrorCode,
  description: 'description' in overrides ? (overrides.description ?? null) : baseErrorMapping.description,
})

const makeRoutingError = (overrides: Partial<RoutingError>): RoutingError => ({
  ...baseRoutingError,
  id: overrides.id ?? baseRoutingError.id,
  provider: 'provider' in overrides ? (overrides.provider ?? null) : baseRoutingError.provider,
  failPolicy: overrides.failPolicy ?? baseRoutingError.failPolicy,
  brandSpecific: overrides.brandSpecific ?? baseRoutingError.brandSpecific,
  inactive: overrides.inactive ?? baseRoutingError.inactive,
})

const makeRoutingRule = (overrides: Partial<RoutingRule>): RoutingRule => ({
  ...baseRoutingRule,
  id: overrides.id ?? baseRoutingRule.id,
  priority: overrides.priority ?? baseRoutingRule.priority,
  countries: 'countries' in overrides ? (overrides.countries ?? null) : baseRoutingRule.countries,
  currency: 'currency' in overrides ? (overrides.currency ?? null) : baseRoutingRule.currency,
  provider: 'provider' in overrides ? (overrides.provider ?? null) : baseRoutingRule.provider,
  inactive: overrides.inactive ?? baseRoutingRule.inactive,
})

const makeRescueProvider = (overrides: Partial<RescueProviderSettings>): RescueProviderSettings => ({
  ...baseRescueProvider,
  id: overrides.id ?? baseRescueProvider.id,
  countries: 'countries' in overrides ? (overrides.countries ?? null) : baseRescueProvider.countries,
  rescueProviders:
    'rescueProviders' in overrides ? (overrides.rescueProviders ?? null) : baseRescueProvider.rescueProviders,
  excludeErrorCodes:
    'excludeErrorCodes' in overrides ? (overrides.excludeErrorCodes ?? null) : baseRescueProvider.excludeErrorCodes,
  currentBrandOnly: overrides.currentBrandOnly ?? baseRescueProvider.currentBrandOnly,
})

const makeSecret = (overrides: Partial<ProviderSecret>): ProviderSecret => ({
  ...baseSecret,
  id: overrides.id ?? baseSecret.id,
  modifiedAt: overrides.modifiedAt ?? baseSecret.modifiedAt,
})

describe('providersPageViewModel', () => {
  it('filters providers by type, active flag, code, and display name', () => {
    const providers = [
      makeProvider({ id: 1, code: 'stripe_primary', type: 'purchase', displayName: 'Stripe Primary', active: true }),
      makeProvider({ id: 2, code: 'trustly_ach', type: 'redemption', displayName: 'Trustly ACH', active: false }),
      makeProvider({ id: 3, code: 'paypal', type: 'both', displayName: null, active: true }),
    ]

    expect(
      filterProviders(providers, { ...DEFAULT_PROVIDER_FILTERS, type: 'purchase' }).map((row) => row.code),
    ).toEqual(['stripe_primary'])
    expect(filterProviders(providers, { ...DEFAULT_PROVIDER_FILTERS, active: 'false' }).map((row) => row.code)).toEqual(
      ['trustly_ach'],
    )
    expect(
      filterProviders(providers, { ...DEFAULT_PROVIDER_FILTERS, search: ' PRIMARY ' }).map((row) => row.code),
    ).toEqual(['stripe_primary'])
    expect(filterProviders(providers, { ...DEFAULT_PROVIDER_FILTERS, search: 'pay' }).map((row) => row.code)).toEqual([
      'paypal',
    ])
  })

  it('filters volume allocations by country and currency', () => {
    const allocations = [
      makeVolumeAllocation({ id: 1, provider: 'stripe', country: 'US', currency: 'USD' }),
      makeVolumeAllocation({ id: 2, provider: 'nuvei', country: 'CA', currency: 'CAD' }),
      makeVolumeAllocation({ id: 3, provider: 'paypal', country: 'US', currency: 'USD' }),
    ]

    expect(
      filterVolumeAllocations(allocations, { ...DEFAULT_VOLUME_FILTERS, country: 'US', currency: 'USD' }).map(
        (row) => row.provider,
      ),
    ).toEqual(['stripe', 'paypal'])
  })

  it('filters error mappings by provider and internal codes', () => {
    const mappings = [
      makeErrorMapping({ id: 1, errorCode: 'card_declined', mappedErrorCode: 'PAYMENT_DECLINED' }),
      makeErrorMapping({ id: 2, errorCode: 'expired_card', mappedErrorCode: 'CARD_EXPIRED' }),
      makeErrorMapping({ id: 3, errorCode: 'provider_timeout', mappedErrorCode: null }),
    ]

    expect(
      filterErrorMappings(mappings, { ...DEFAULT_ERROR_MAPPING_FILTERS, search: ' expired ' }).map((row) => row.id),
    ).toEqual([2])
    expect(
      filterErrorMappings(mappings, { ...DEFAULT_ERROR_MAPPING_FILTERS, search: 'timeout' }).map((row) => row.id),
    ).toEqual([3])
  })

  it('builds provider and volume allocation row display values', () => {
    const [providerRow] = getProviderRows([
      makeProvider({ id: 1, type: 'both', displayName: null, countries: null, paymentMode: null, active: false }),
    ])
    const [volumeRow] = getVolumeAllocationRows([
      makeVolumeAllocation({ id: 2, country: null, currency: null, allocation: 35, paymentMode: null }),
    ])

    expect(getProviderTypeBadge('redemption')).toEqual({ variant: 'warning', label: 'Redemption' })
    expect(providerRow).toMatchObject({
      id: '1',
      displayName: '-',
      type: { variant: 'success', label: 'Both' },
      countries: 'All',
      active: { variant: 'secondary', label: 'Inactive' },
    })
    expect(volumeRow).toMatchObject({
      id: '2',
      country: 'All',
      currency: 'All',
      allocation: '35%',
      paymentMode: '-',
    })
  })

  it('builds routing, rescue, mapping, and secret row display values', () => {
    const [routingErrorRow] = getRoutingErrorRows([
      makeRoutingError({ id: 1, provider: null, failPolicy: 'fallback', brandSpecific: true, inactive: true }),
    ])
    const [routingRuleRow] = getRoutingRuleRows([
      makeRoutingRule({ id: 2, priority: 7, countries: null, currency: null, provider: null, inactive: false }),
    ])
    const [rescueRow] = getRescueProviderRows([
      makeRescueProvider({
        id: 3,
        countries: null,
        rescueProviders: null,
        excludeErrorCodes: null,
        currentBrandOnly: true,
      }),
    ])
    const [mappingRow] = getErrorMappingRows([makeErrorMapping({ id: 4, description: null, mappedErrorCode: null })])
    const [secretRow] = getProviderSecretRows([makeSecret({ id: 5, modifiedAt: '2024-01-01T00:00:00Z' })])

    expect(routingErrorRow).toMatchObject({
      provider: 'All',
      failPolicy: { variant: 'warning', label: 'Fallback' },
      brandSpecific: 'Yes',
      inactive: { variant: 'secondary', label: 'Inactive' },
    })
    expect(routingRuleRow).toMatchObject({
      priority: '7',
      countries: 'All',
      currency: 'All',
      provider: '-',
      inactive: { variant: 'success', label: 'Active' },
    })
    expect(rescueRow).toMatchObject({
      countries: 'All',
      rescueProviders: '-',
      excludeErrorCodes: '-',
      currentBrandOnly: 'Yes',
    })
    expect(mappingRow).toMatchObject({ id: '4', description: '-', mappedErrorCode: '-' })
    expect(secretRow?.modifiedAt).toContain('2024')
  })
})
