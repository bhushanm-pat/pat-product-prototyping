import React, { useState, useMemo } from 'react'
import { FilterSelect, SearchForm, ModelBadge, type ColumnConfig } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import {
  MOCK_PROVIDERS,
  MOCK_VOLUME_ALLOCATIONS,
  MOCK_ROUTING_ERRORS,
  MOCK_ROUTING_RULES,
  MOCK_RESCUE_PROVIDERS,
  MOCK_ERROR_MAPPINGS,
  MOCK_PROVIDER_SECRETS,
} from '@/backoffice/data'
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
  getRescueProviderRows,
  getRoutingErrorRows,
  getRoutingRuleRows,
  getVolumeAllocationRows,
} from '@/backoffice/components/pages/payment/view-models/providersPageViewModel'
import { ProviderTablePage } from '@/backoffice/components/pages/payment/ProvidersPage.parts'

interface ProvidersPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Providers Page mock UI surface.
 *
 * @param props - Active payment-provider subview to render.
 * @returns JSX for the mock mobile casino experience.
 */
export const ProvidersPage: React.FC<ProvidersPageProps> = ({ view }) => {
  switch (view) {
    case 'ProviderView':
      return <ProvidersListView />
    case 'VolumeAllocationView':
      return <VolumeAllocationView />
    case 'RoutingErrorView':
      return <RoutingErrorsView />
    case 'RoutingRuleView':
      return <RoutingRulesView />
    case 'RescueProvidersView':
      return <RescueProvidersView />
    case 'ErrorMappingView':
      return <ErrorMappingView />
    case 'ProviderSecretView':
      return <SecretManagerView />
    default:
      return <ProvidersListView />
  }
}

const ProvidersListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_PROVIDER_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_PROVIDER_FILTERS)
  }

  const typeOptions = [
    { value: 'purchase', label: 'Purchase' },
    { value: 'redemption', label: 'Redemption' },
    { value: 'both', label: 'Both' },
  ]

  const activeOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'displayName', label: 'Display Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true, alignment: 'center' as const },
    { key: 'integrationType', label: 'Integration', sortable: true },
    { key: 'paymentMode', label: 'Mode', sortable: true },
    { key: 'countries', label: 'Countries', sortable: false },
    { key: 'active', label: 'Active', sortable: true, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => filterProviders(MOCK_PROVIDERS, filters), [filters])

  const data = getProviderRows(filteredData).map((provider) => ({
    id: provider.id,
    code: provider.code,
    displayName: provider.displayName,
    type: <ModelBadge key={`type-${provider.id}`} badge={provider.type} />,
    integrationType: provider.integrationType,
    paymentMode: provider.paymentMode,
    countries: provider.countries,
    active: <ModelBadge key={`active-${provider.id}`} badge={provider.active} />,
  }))

  return (
    <ProviderTablePage
      title='Payment Providers'
      description='Manage payment provider configurations'
      columns={columns}
      data={data}
      toolbar={
        <>
          <FilterSelect
            label='Type'
            value={filters.type}
            onChange={(v) => {
              setFilters({ ...filters, type: v })
            }}
            options={typeOptions}
            placeholder='All Types'
            className='w-40'
          />
          <FilterSelect
            label='Active'
            value={filters.active}
            onChange={(v) => {
              setFilters({ ...filters, active: v })
            }}
            options={activeOptions}
            placeholder='All'
            className='w-32'
          />
          <SearchForm
            value={filters.search}
            onChange={(v) => {
              setFilters({ ...filters, search: v })
            }}
            placeholder='Search code or name...'
            label='Search'
            className='w-64'
          />
        </>
      }
      actions={[
        { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
        { text: 'Search', icon: 'search', variant: 'primary' },
        { text: 'Add Provider', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const VolumeAllocationView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_VOLUME_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_VOLUME_FILTERS)
  }

  const countryOptions = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
  ]

  const currencyOptions = [
    { value: 'USD', label: 'USD' },
    { value: 'CAD', label: 'CAD' },
    { value: 'GBP', label: 'GBP' },
  ]

  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'country', label: 'Country', sortable: true },
    { key: 'currency', label: 'Currency', sortable: true },
    { key: 'integrationType', label: 'Integration', sortable: true },
    { key: 'allocation', label: 'Allocation %', sortable: true, alignment: 'right' as const },
    { key: 'paymentMode', label: 'Mode', sortable: true },
  ]

  const filteredData = useMemo(() => filterVolumeAllocations(MOCK_VOLUME_ALLOCATIONS, filters), [filters])

  const data = getVolumeAllocationRows(filteredData).map((va) => ({
    id: va.id,
    provider: va.provider,
    country: va.country,
    currency: va.currency,
    integrationType: va.integrationType,
    allocation: va.allocation,
    paymentMode: va.paymentMode,
  }))

  return (
    <ProviderTablePage
      title='Volume Allocation'
      description='Configure transaction volume distribution across providers'
      columns={columns}
      data={data}
      toolbar={
        <>
          <FilterSelect
            label='Country'
            value={filters.country}
            onChange={(v) => {
              setFilters({ ...filters, country: v })
            }}
            options={countryOptions}
            placeholder='All Countries'
            className='w-48'
          />
          <FilterSelect
            label='Currency'
            value={filters.currency}
            onChange={(v) => {
              setFilters({ ...filters, currency: v })
            }}
            options={currencyOptions}
            placeholder='All Currencies'
            className='w-40'
          />
        </>
      }
      actions={[
        { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
        { text: 'Search', icon: 'search', variant: 'primary' },
        { text: 'Add Allocation', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const RoutingErrorsView: React.FC = () => {
  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'errorCode', label: 'Error Code', sortable: true },
    { key: 'errorType', label: 'Error Type', sortable: true },
    { key: 'failPolicy', label: 'Fail Policy', sortable: true, alignment: 'center' as const },
    { key: 'brandSpecific', label: 'Brand Specific', sortable: true, alignment: 'center' as const },
    { key: 'inactive', label: 'Status', sortable: true, alignment: 'center' as const },
  ]

  const data = getRoutingErrorRows(MOCK_ROUTING_ERRORS).map((error) => ({
    id: error.id,
    provider: error.provider,
    errorCode: error.errorCode,
    errorType: error.errorType,
    failPolicy: <ModelBadge key={`policy-${error.id}`} badge={error.failPolicy} />,
    brandSpecific: error.brandSpecific,
    inactive: <ModelBadge key={`active-${error.id}`} badge={error.inactive} />,
  }))

  return (
    <ProviderTablePage
      title='Routing Errors'
      description='Configure error handling for payment routing'
      columns={columns}
      data={data}
      actions={[
        { text: 'Refresh', icon: 'refresh', variant: 'secondary' },
        { text: 'Add Error Config', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const RoutingRulesView: React.FC = () => {
  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'priority', label: 'Priority', sortable: true, alignment: 'right' as const },
    { key: 'ruleType', label: 'Rule Type', sortable: true },
    { key: 'routingType', label: 'Routing Type', sortable: true },
    { key: 'countries', label: 'Countries', sortable: false },
    { key: 'currency', label: 'Currency', sortable: true },
    { key: 'provider', label: 'Providers', sortable: false },
    { key: 'inactive', label: 'Status', sortable: true, alignment: 'center' as const },
  ]

  const data = getRoutingRuleRows(MOCK_ROUTING_RULES).map((rule) => ({
    id: rule.id,
    priority: rule.priority,
    ruleType: rule.ruleType,
    routingType: rule.routingType,
    countries: rule.countries,
    currency: rule.currency,
    provider: rule.provider,
    inactive: <ModelBadge key={`active-${rule.id}`} badge={rule.inactive} />,
  }))

  return (
    <ProviderTablePage
      title='Routing Rules'
      description='Configure payment routing rules and priorities'
      columns={columns}
      data={data}
      actions={[
        { text: 'Refresh', icon: 'refresh', variant: 'secondary' },
        { text: 'Add Rule', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const RescueProvidersView: React.FC = () => {
  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'paymentMethodType', label: 'Method Type', sortable: true },
    { key: 'countries', label: 'Countries', sortable: false },
    { key: 'rescueProviders', label: 'Rescue Providers', sortable: false },
    { key: 'excludeErrorCodes', label: 'Excluded Errors', sortable: false },
    { key: 'currentBrandOnly', label: 'Brand Only', sortable: true, alignment: 'center' as const },
  ]

  const data = getRescueProviderRows(MOCK_RESCUE_PROVIDERS).map((rp) => ({
    id: rp.id,
    paymentMethodType: rp.paymentMethodType,
    countries: rp.countries,
    rescueProviders: rp.rescueProviders,
    excludeErrorCodes: rp.excludeErrorCodes,
    currentBrandOnly: rp.currentBrandOnly,
  }))

  return (
    <ProviderTablePage
      title='Rescue Providers'
      description='Configure fallback providers for failed transactions'
      columns={columns}
      data={data}
      actions={[
        { text: 'Refresh', icon: 'refresh', variant: 'secondary' },
        { text: 'Add Rescue Config', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const ErrorMappingView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_ERROR_MAPPING_FILTERS)

  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'errorCode', label: 'Error Code', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'mappedErrorCode', label: 'Mapped Code', sortable: true },
  ]

  const filteredData = useMemo(() => filterErrorMappings(MOCK_ERROR_MAPPINGS, filters), [filters])

  const data = getErrorMappingRows(filteredData).map((em) => ({
    id: em.id,
    errorCode: em.errorCode,
    type: em.type,
    description: em.description,
    mappedErrorCode: em.mappedErrorCode,
  }))

  return (
    <ProviderTablePage
      title='Error Mapping'
      description='Map provider error codes to internal error codes'
      columns={columns}
      data={data}
      toolbar={
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ search: v })
          }}
          placeholder='Search error code...'
          label='Error Code'
          className='w-64'
        />
      }
      actions={[
        { text: 'Refresh', icon: 'refresh', variant: 'secondary' },
        { text: 'Add Mapping', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}

const SecretManagerView: React.FC = () => {
  const columns: ColumnConfig[] = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'providerCode', label: 'Provider', sortable: true },
    { key: 'secretKey', label: 'Secret Key', sortable: true },
    { key: 'secretValue', label: 'Value', sortable: false },
    { key: 'environment', label: 'Environment', sortable: true },
    { key: 'modifiedAt', label: 'Modified', sortable: true },
    { key: 'createdBy', label: 'Created By', sortable: true },
  ]

  const data = getProviderSecretRows(MOCK_PROVIDER_SECRETS).map((secret) => ({
    id: secret.id,
    providerCode: secret.providerCode,
    secretKey: secret.secretKey,
    secretValue: secret.secretValue,
    environment: secret.environment,
    modifiedAt: secret.modifiedAt,
    createdBy: secret.createdBy,
  }))

  return (
    <ProviderTablePage
      title='Secret Manager'
      description='Manage provider API keys and secrets'
      columns={columns}
      data={data}
      notice={
        <div className='p-4 bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg flex items-center gap-2 text-bo-amber-500'>
          <span>⚠️</span>
          <span className='text-sm font-medium'>
            Secrets are masked for security. Contact admin to view or modify values.
          </span>
        </div>
      }
      actions={[
        { text: 'Refresh', icon: 'refresh', variant: 'secondary' },
        { text: 'Add Secret', icon: 'plus', variant: 'secondary' },
      ]}
    />
  )
}
