import type {
  ErrorMapping,
  PaymentProvider,
  ProviderSecret,
  RescueProviderSettings,
  RoutingError,
  RoutingRule,
  VolumeAllocation,
} from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type ProviderBadgeVariant = BadgeVariant

export interface ProviderFilters {
  type: string
  active: string
  search: string
}

export interface VolumeFilters {
  country: string
  currency: string
}

export interface ErrorMappingFilters {
  search: string
}

export type ProviderBadgeModel = BadgeModel

export interface ProviderRow {
  id: string
  code: string
  displayName: string
  type: ProviderBadgeModel
  integrationType: string
  paymentMode: string
  countries: string
  active: ProviderBadgeModel
}

export interface VolumeAllocationRow {
  id: string
  provider: string
  country: string
  currency: string
  integrationType: string
  allocation: string
  paymentMode: string
}

export interface RoutingErrorRow {
  id: string
  provider: string
  errorCode: string
  errorType: string
  failPolicy: ProviderBadgeModel
  brandSpecific: string
  inactive: ProviderBadgeModel
}

export interface RoutingRuleRow {
  id: string
  priority: string
  ruleType: string
  routingType: string
  countries: string
  currency: string
  provider: string
  inactive: ProviderBadgeModel
}

export interface RescueProviderRow {
  id: string
  paymentMethodType: string
  countries: string
  rescueProviders: string
  excludeErrorCodes: string
  currentBrandOnly: string
}

export interface ErrorMappingRow {
  id: string
  errorCode: string
  type: string
  description: string
  mappedErrorCode: string
}

export interface ProviderSecretRow {
  id: string
  providerCode: string
  secretKey: string
  secretValue: string
  environment: string
  modifiedAt: string
  createdBy: string
}

export const DEFAULT_PROVIDER_FILTERS: ProviderFilters = {
  type: '',
  active: '',
  search: '',
}

export const DEFAULT_VOLUME_FILTERS: VolumeFilters = {
  country: '',
  currency: '',
}

export const DEFAULT_ERROR_MAPPING_FILTERS: ErrorMappingFilters = {
  search: '',
}

const PROVIDER_TYPE_BADGES: Record<string, ProviderBadgeModel> = {
  purchase: { variant: 'info', label: 'Purchase' },
  redemption: { variant: 'warning', label: 'Redemption' },
  both: { variant: 'success', label: 'Both' },
}

const FAIL_POLICY_BADGES: Record<string, ProviderBadgeModel> = {
  retry: { variant: 'info', label: 'Retry' },
  fail: { variant: 'destructive', label: 'Fail' },
  fallback: { variant: 'warning', label: 'Fallback' },
  skip: { variant: 'secondary', label: 'Skip' },
}

/**
 * Applies the provider list filters from the BO provider tab.
 */
export const filterProviders = (providers: readonly PaymentProvider[], filters: ProviderFilters): PaymentProvider[] => {
  const search = filters.search.trim().toLowerCase()

  return providers.filter((provider) => {
    if (filters.type.length > 0 && provider.type !== filters.type) return false
    if (filters.active === 'true' && !provider.active) return false
    if (filters.active === 'false' && provider.active) return false
    if (search.length > 0) {
      const matches =
        provider.code.toLowerCase().includes(search) || (provider.displayName?.toLowerCase().includes(search) ?? false)
      if (!matches) return false
    }

    return true
  })
}

/**
 * Applies the payment volume allocation filters.
 */
export const filterVolumeAllocations = (
  allocations: readonly VolumeAllocation[],
  filters: VolumeFilters,
): VolumeAllocation[] =>
  allocations.filter((allocation) => {
    if (filters.country.length > 0 && allocation.country !== filters.country) return false
    if (filters.currency.length > 0 && allocation.currency !== filters.currency) return false

    return true
  })

/**
 * Applies error-code search to provider error mappings.
 */
export const filterErrorMappings = (
  mappings: readonly ErrorMapping[],
  filters: ErrorMappingFilters,
): ErrorMapping[] => {
  const search = filters.search.trim().toLowerCase()
  if (search.length === 0) return [...mappings]

  return mappings.filter(
    (mapping) =>
      mapping.errorCode.toLowerCase().includes(search) ||
      (mapping.mappedErrorCode?.toLowerCase().includes(search) ?? false),
  )
}

const formatList = (values: readonly string[] | null, fallback: string): string => values?.join(', ') || fallback

/**
 * Returns provider active-state badge metadata.
 */
export const getProviderActiveBadge = (active: boolean): ProviderBadgeModel =>
  active ? { variant: 'success', label: 'Active' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Returns provider type badge metadata.
 */
export const getProviderTypeBadge = (type: string): ProviderBadgeModel =>
  PROVIDER_TYPE_BADGES[type] ?? { variant: 'secondary', label: type }

/**
 * Returns routing error fail-policy badge metadata.
 */
export const getProviderFailPolicyBadge = (policy: string): ProviderBadgeModel =>
  FAIL_POLICY_BADGES[policy] ?? { variant: 'secondary', label: policy }

/**
 * Builds display-ready provider table rows.
 */
export const getProviderRows = (providers: readonly PaymentProvider[]): ProviderRow[] =>
  providers.map((provider) => ({
    id: provider.id.toString(),
    code: provider.code,
    displayName: provider.displayName || '-',
    type: getProviderTypeBadge(provider.type),
    integrationType: provider.integrationType,
    paymentMode: provider.paymentMode || '-',
    countries: formatList(provider.countries, 'All'),
    active: getProviderActiveBadge(provider.active),
  }))

/**
 * Builds display-ready volume allocation table rows.
 */
export const getVolumeAllocationRows = (allocations: readonly VolumeAllocation[]): VolumeAllocationRow[] =>
  allocations.map((allocation) => ({
    id: allocation.id.toString(),
    provider: allocation.provider,
    country: allocation.country || 'All',
    currency: allocation.currency || 'All',
    integrationType: allocation.integrationType,
    allocation: `${String(allocation.allocation)}%`,
    paymentMode: allocation.paymentMode || '-',
  }))

/**
 * Builds display-ready routing error table rows.
 */
export const getRoutingErrorRows = (errors: readonly RoutingError[]): RoutingErrorRow[] =>
  errors.map((error) => ({
    id: error.id.toString(),
    provider: error.provider || 'All',
    errorCode: error.errorCode,
    errorType: error.errorType,
    failPolicy: getProviderFailPolicyBadge(error.failPolicy),
    brandSpecific: error.brandSpecific ? 'Yes' : 'No',
    inactive: getProviderActiveBadge(!error.inactive),
  }))

/**
 * Builds display-ready routing rule table rows.
 */
export const getRoutingRuleRows = (rules: readonly RoutingRule[]): RoutingRuleRow[] =>
  rules.map((rule) => ({
    id: rule.id.toString(),
    priority: rule.priority.toString(),
    ruleType: rule.ruleType,
    routingType: rule.routingType,
    countries: formatList(rule.countries, 'All'),
    currency: rule.currency || 'All',
    provider: formatList(rule.provider, '-'),
    inactive: getProviderActiveBadge(!rule.inactive),
  }))

/**
 * Builds display-ready rescue provider table rows.
 */
export const getRescueProviderRows = (providers: readonly RescueProviderSettings[]): RescueProviderRow[] =>
  providers.map((provider) => ({
    id: provider.id.toString(),
    paymentMethodType: provider.paymentMethodType,
    countries: formatList(provider.countries, 'All'),
    rescueProviders: formatList(provider.rescueProviders, '-'),
    excludeErrorCodes: formatList(provider.excludeErrorCodes, '-'),
    currentBrandOnly: provider.currentBrandOnly ? 'Yes' : 'No',
  }))

/**
 * Builds display-ready error mapping table rows.
 */
export const getErrorMappingRows = (mappings: readonly ErrorMapping[]): ErrorMappingRow[] =>
  mappings.map((mapping) => ({
    id: mapping.id.toString(),
    errorCode: mapping.errorCode,
    type: mapping.type,
    description: mapping.description || '-',
    mappedErrorCode: mapping.mappedErrorCode || '-',
  }))

/**
 * Builds display-ready provider secret table rows.
 */
export const getProviderSecretRows = (secrets: readonly ProviderSecret[]): ProviderSecretRow[] =>
  secrets.map((secret) => ({
    id: secret.id.toString(),
    providerCode: secret.providerCode,
    secretKey: secret.secretKey,
    secretValue: secret.secretValue,
    environment: secret.environment,
    modifiedAt: new Date(secret.modifiedAt).toLocaleDateString(),
    createdBy: secret.createdBy,
  }))
