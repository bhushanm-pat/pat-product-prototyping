import { Retool } from '@tryretool/custom-component-support'
import type { CatalogBridgeState } from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import { coerceRows } from './helpers'
import type { FeatureRow } from './types'

interface HydratedPickerStateConfig {
  statePrefix: string
  labelPrefix: string
  listQuery: string
  hydrateQuery: string
}

interface ListOnlyPickerStateConfig {
  statePrefix: string
  labelPrefix: string
  listQuery: string
  rowsDescription?: string
}

/** Read Retool state for account random-reward picker rows and hydration. */
export function useRandomRewardState(): CatalogBridgeState<FeatureRow> {
  return useHydratedPickerState({
    statePrefix: 'randomRewardPicker',
    labelPrefix: 'Account random reward picker',
    listQuery: 'accountFeatureRandomRewardTemplates',
    hydrateQuery: 'accountFeatureRandomRewardTemplatesByCodes',
  })
}

/** Read Retool state for account chain-offer picker rows and hydration. */
export function useChainOfferState(): CatalogBridgeState<FeatureRow> {
  return useHydratedPickerState({
    statePrefix: 'chainOfferTemplatePicker',
    labelPrefix: 'Account chain offer picker',
    listQuery: 'accountFeatureChainOfferTemplates',
    hydrateQuery: 'accountFeatureChainOfferTemplatesByCodes',
  })
}

/** Read Retool state for account questline picker rows and hydration. */
export function useQuestlineState(): CatalogBridgeState<FeatureRow> {
  return useHydratedPickerState({
    statePrefix: 'questlineTemplatePicker',
    labelPrefix: 'Account questline picker',
    listQuery: 'accountFeatureQuestlineTemplates',
    hydrateQuery: 'accountFeatureQuestlineTemplatesByCodes',
  })
}

/** Read Retool state for account loyalty-system picker rows and hydration. */
export function useLoyaltyState(): CatalogBridgeState<FeatureRow> {
  return useHydratedPickerState({
    statePrefix: 'loyaltySystemPicker',
    labelPrefix: 'Account loyalty picker',
    listQuery: 'accountFeatureLoyaltyTemplates',
    hydrateQuery: 'accountFeatureLoyaltyTemplatesByCodes',
  })
}

/** Read Retool state for account XP-balance picker rows and hydration. */
export function useXpState(): CatalogBridgeState<FeatureRow> {
  return useHydratedPickerState({
    statePrefix: 'xpVariantPicker',
    labelPrefix: 'Account XP picker',
    listQuery: 'accountFeatureXpBalances',
    hydrateQuery: 'accountFeatureXpBalancesByCodes',
  })
}

/** Read Retool state for account meta-game template picker rows. */
export function useMetaGameTemplateState(): CatalogBridgeState<FeatureRow> {
  return useListOnlyPickerState({
    statePrefix: 'metaGameTemplatePicker',
    labelPrefix: 'Account meta-game template picker',
    listQuery: 'accountFeatureMetaGameTemplates',
    rowsDescription:
      '{{ Array.isArray(accountFeatureMetaGameTemplates.data) ? accountFeatureMetaGameTemplates.data : (Array.isArray(accountFeatureMetaGameTemplates.data?.rows?.[0]) ? accountFeatureMetaGameTemplates.data.rows[0] : formatDataAsArray(accountFeatureMetaGameTemplates.data || [])) }}',
  })
}

function useHydratedPickerState(config: HydratedPickerStateConfig): CatalogBridgeState<FeatureRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: `${config.statePrefix}Rows`,
    label: `${config.labelPrefix} rows`,
    description: rowsDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: `${config.statePrefix}Loading`,
    label: `${config.labelPrefix} loading`,
    description: loadingDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: `${config.statePrefix}Error`,
    label: `${config.labelPrefix} error`,
    description: errorDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: `${config.statePrefix}Hydrated`,
    label: `${config.labelPrefix} hydrated`,
    description: rowsDescription(config.hydrateQuery),
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: `${config.statePrefix}Hydrating`,
    label: `${config.labelPrefix} hydrating`,
    description: loadingDescription(config.hydrateQuery),
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: `${config.statePrefix}HydrateError`,
    label: `${config.labelPrefix} hydrate error`,
    description: errorDescription(config.hydrateQuery),
    inspector: 'hidden',
    initialValue: '',
  })
  return makeState(rowsRaw, isLoading, errorMessage, hydratedRaw, isHydrating, hydrateErrorMessage)
}

function useListOnlyPickerState(config: ListOnlyPickerStateConfig): CatalogBridgeState<FeatureRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: `${config.statePrefix}Rows`,
    label: `${config.labelPrefix} rows`,
    description: config.rowsDescription ?? rowsDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: `${config.statePrefix}Loading`,
    label: `${config.labelPrefix} loading`,
    description: loadingDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: `${config.statePrefix}Error`,
    label: `${config.labelPrefix} error`,
    description: errorDescription(config.listQuery),
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: coerceRows(rowsRaw),
    isLoading: isLoading === true,
    errorMessage: readString(errorMessage),
    hydrated: [],
    isHydrating: false,
    hydrateErrorMessage: '',
  }
}

function rowsDescription(queryName: string): string {
  return `{{ formatDataAsArray(${queryName}.data || []) }}`
}

function loadingDescription(queryName: string): string {
  return `{{ ${queryName}.isFetching }}`
}

function errorDescription(queryName: string): string {
  return `{{ ${queryName}.error ? ${queryName}.error.message : '' }}`
}

/** Compose typed picker bridge state from Retool array/string bindings. */
function makeState(
  rowsRaw: unknown,
  isLoading: unknown,
  errorMessage: unknown,
  hydratedRaw: unknown,
  isHydrating: unknown,
  hydrateErrorMessage: unknown,
): CatalogBridgeState<FeatureRow> {
  return {
    rows: coerceRows(rowsRaw),
    isLoading: isLoading === true,
    errorMessage: readString(errorMessage),
    hydrated: coerceRows(hydratedRaw),
    isHydrating: isHydrating === true,
    hydrateErrorMessage: readString(hydrateErrorMessage),
  }
}
