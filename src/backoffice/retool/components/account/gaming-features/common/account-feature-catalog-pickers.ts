import { useCallback, useMemo, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  usePaginatedCatalogBridge,
  useDefinedCatalogBridge,
  type CatalogBridgeEvents,
  type CatalogBridgeState,
  type DefinedCatalogBridgeBindings,
  type PickerBridge,
} from '@/backoffice/retool/shared/pickers/common'
import { fireRetoolEventAfterStateSync, toRetoolSerializableObject } from '@/backoffice/retool/shared/retool'
import type {
  ChainOfferTemplateOption,
  ChainOfferTemplatePickerBridge,
  ChainOfferTemplatePickerFilter,
  ChainOfferTemplatePickerParams,
} from '@/backoffice/retool/shared/pickers/chain-offer-template-picker'
import type {
  LoyaltySystemOption,
  LoyaltySystemPickerBridge,
  LoyaltySystemPickerFilter,
  LoyaltySystemPickerParams,
} from '@/backoffice/retool/shared/pickers/loyalty-system-picker'
import type {
  QuestlineTemplateOption,
  QuestlineTemplatePickerBridge,
  QuestlineTemplatePickerFilter,
  QuestlineTemplatePickerParams,
} from '@/backoffice/retool/shared/pickers/questline-template-picker'
import type {
  RandomRewardOption,
  RandomRewardPickerBridge,
  RandomRewardPickerFilter,
  RandomRewardPickerParams,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import type {
  XpVariantOption,
  XpVariantPickerBridge,
  XpVariantPickerFilter,
  XpVariantPickerParams,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import {
  accountChainOfferBridge,
  accountLoyaltyBridge,
  accountQuestlineBridge,
  accountRandomRewardBridge,
  accountXpBridge,
  buildRandomRewardParams,
  metaGameRowToOption,
  type MetaGameTemplateOption,
  type MetaGameTemplatePickerBridge,
  type MetaGameTemplatePickerFilter,
  type MetaGameTemplatePickerParams,
} from './account-feature-picker-definitions'
import {
  useChainOfferState,
  useLoyaltyState,
  useMetaGameTemplateState,
  useQuestlineState,
  useRandomRewardState,
  useXpState,
} from './account-feature-picker-state'
import type { RetoolEvents } from './retoolBridge'
import type { FeatureRow } from './types'

export { findFeatureRowByPickerCode, rowNumber } from './account-feature-picker-definitions'
export type {
  MetaGameTemplateOption,
  MetaGameTemplatePickerBridge,
  MetaGameTemplatePickerFilter,
  MetaGameTemplatePickerParams,
  MetaGameTemplateSortColumn,
} from './account-feature-picker-definitions'

/** Active-only random reward filter used by account assignment flows. */
export const ACCOUNT_RANDOM_REWARD_FILTER: RandomRewardPickerFilter = {
  active: true,
}

/** Account XP picker filter; SQL also includes inactive variants with balance. */
export const ACCOUNT_XP_VARIANT_FILTER: XpVariantPickerFilter = {
  active: true,
}

interface PickerBindingConfig {
  statePrefix: string
  labelPrefix: string
}

/** Build the account random reward picker bridge from server-side query state. */
export function useAccountRandomRewardPicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchRandomRewardTemplatesSearch' | 'hydrateRandomRewardCodes'>,
): RandomRewardPickerBridge {
  const state = useRowsOverrideState(useRandomRewardState(), rows)
  const bindings = useObjectFilterPickerBindings<RandomRewardPickerFilter>(
    state,
    {
      statePrefix: 'randomRewardPicker',
      labelPrefix: 'Account random reward picker',
    },
    {
      fetch: events.fetchRandomRewardTemplatesSearch,
      hydrate: events.hydrateRandomRewardCodes,
    },
  )
  const core = useDefinedCatalogBridge<
    FeatureRow,
    RandomRewardOption,
    RandomRewardPickerFilter,
    RandomRewardPickerParams
  >(accountRandomRewardBridge, bindings)
  return useRandomRewardPrefetch(core)
}

/** Build the account chain offer template picker bridge from server state. */
export function useAccountChainOfferTemplatePicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchChainOfferTemplatePicker' | 'hydrateChainOfferTemplateCodes'>,
): ChainOfferTemplatePickerBridge {
  const state = useRowsOverrideState(useChainOfferState(), rows)
  const bindings = useNoFilterPickerBindings<ChainOfferTemplatePickerFilter>(
    state,
    {
      statePrefix: 'chainOfferTemplatePicker',
      labelPrefix: 'Account chain offer template picker',
    },
    {
      fetch: events.fetchChainOfferTemplatePicker,
      hydrate: events.hydrateChainOfferTemplateCodes,
    },
  )
  return useDefinedCatalogBridge<
    FeatureRow,
    ChainOfferTemplateOption,
    ChainOfferTemplatePickerFilter,
    ChainOfferTemplatePickerParams
  >(accountChainOfferBridge, bindings)
}

/** Build the account questline template picker bridge from server state. */
export function useAccountQuestlineTemplatePicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchQuestlineTemplatePicker' | 'hydrateQuestlineTemplateCodes'>,
): QuestlineTemplatePickerBridge {
  const state = useRowsOverrideState(useQuestlineState(), rows)
  const bindings = useNoFilterPickerBindings<QuestlineTemplatePickerFilter>(
    state,
    {
      statePrefix: 'questlineTemplatePicker',
      labelPrefix: 'Account questline template picker',
    },
    {
      fetch: events.fetchQuestlineTemplatePicker,
      hydrate: events.hydrateQuestlineTemplateCodes,
    },
  )
  return useDefinedCatalogBridge<
    FeatureRow,
    QuestlineTemplateOption,
    QuestlineTemplatePickerFilter,
    QuestlineTemplatePickerParams
  >(accountQuestlineBridge, bindings)
}

/** Build the account loyalty system picker bridge from server state. */
export function useAccountLoyaltySystemPicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchLoyaltySystemPicker' | 'hydrateLoyaltySystemCodes'>,
): LoyaltySystemPickerBridge {
  const state = useRowsOverrideState(useLoyaltyState(), rows)
  const bindings = useNoFilterPickerBindings<LoyaltySystemPickerFilter>(
    state,
    {
      statePrefix: 'loyaltySystemPicker',
      labelPrefix: 'Account loyalty system picker',
    },
    {
      fetch: events.fetchLoyaltySystemPicker,
      hydrate: events.hydrateLoyaltySystemCodes,
    },
  )
  return useDefinedCatalogBridge<FeatureRow, LoyaltySystemOption, LoyaltySystemPickerFilter, LoyaltySystemPickerParams>(
    accountLoyaltyBridge,
    bindings,
  )
}

/** Build the account XP variant picker bridge from server-side balance rows. */
export function useAccountXpVariantPicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchXpVariantsSearch' | 'hydrateXpVariantCodes'>,
): XpVariantPickerBridge {
  const state = useRowsOverrideState(useXpState(), rows)
  const bindings = useObjectFilterPickerBindings<XpVariantPickerFilter>(
    state,
    {
      statePrefix: 'xpVariantPicker',
      labelPrefix: 'Account XP variant picker',
    },
    {
      fetch: events.fetchXpVariantsSearch,
      hydrate: events.hydrateXpVariantCodes,
    },
  )
  return useDefinedCatalogBridge<FeatureRow, XpVariantOption, XpVariantPickerFilter, XpVariantPickerParams>(
    accountXpBridge,
    bindings,
  )
}

/** Build the account meta-game template picker bridge from server state. */
export function useAccountMetaGameTemplatePicker(
  rows: readonly FeatureRow[] = [],
  events: Pick<RetoolEvents, 'fetchMetaGameTemplatePicker'>,
): MetaGameTemplatePickerBridge {
  const state = useRowsOverrideState(useMetaGameTemplateState(), rows)
  const [, setParamsState] = Retool.useStateObject({
    name: 'metaGameTemplatePickerParams',
    label: 'Account meta-game template picker params',
    inspector: 'hidden',
    initialValue: {},
  })
  const latestRef = useRef({
    setParamsState,
    fetch: events.fetchMetaGameTemplatePicker,
  })
  latestRef.current = {
    setParamsState,
    fetch: events.fetchMetaGameTemplatePicker,
  }
  const setParams = useCallback((params: MetaGameTemplatePickerParams) => {
    latestRef.current.setParamsState(toRetoolSerializableObject(params))
    fireRetoolEventAfterStateSync(() => latestRef.current.fetch())
  }, [])
  const retry = useCallback(() => fireRetoolEventAfterStateSync(() => latestRef.current.fetch()), [])
  const hydrateCodes = useCallback(() => undefined, [])
  const actions = useMemo(() => ({ setParams, hydrateCodes, retry }), [setParams, hydrateCodes, retry])
  return usePaginatedCatalogBridge<
    FeatureRow,
    MetaGameTemplateOption,
    MetaGameTemplatePickerFilter,
    MetaGameTemplatePickerParams
  >({
    state,
    actions,
    rowToOption: metaGameRowToOption,
    getCode: (option) => option.code,
  })
}

function useNoFilterPickerBindings<TFilter>(
  state: CatalogBridgeState<FeatureRow>,
  config: PickerBindingConfig,
  events: CatalogBridgeEvents,
): DefinedCatalogBridgeBindings<FeatureRow, TFilter> {
  const setParamsState = usePickerParamsState(config)
  const setHydrateCodesState = usePickerHydrateCodesState(config)
  return {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'none' },
    events,
  }
}

function useObjectFilterPickerBindings<TFilter>(
  state: CatalogBridgeState<FeatureRow>,
  config: PickerBindingConfig,
  events: CatalogBridgeEvents,
): DefinedCatalogBridgeBindings<FeatureRow, TFilter> {
  const setParamsState = usePickerParamsState(config)
  const setHydrateCodesState = usePickerHydrateCodesState(config)
  const setHydrateFilterState = usePickerHydrateFilterState(config)
  return {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'object', setState: setHydrateFilterState },
    events,
  }
}

function usePickerParamsState(config: PickerBindingConfig) {
  const [, setParamsState] = Retool.useStateObject({
    name: `${config.statePrefix}Params`,
    label: `${config.labelPrefix} params`,
    inspector: 'hidden',
    initialValue: {},
  })
  return setParamsState
}

function usePickerHydrateCodesState(config: PickerBindingConfig) {
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: `${config.statePrefix}HydrateCodes`,
    label: `${config.labelPrefix} hydrate codes`,
    inspector: 'hidden',
    initialValue: [],
  })
  return setHydrateCodesState
}

function usePickerHydrateFilterState(config: PickerBindingConfig) {
  const [, setHydrateFilterState] = Retool.useStateObject({
    name: `${config.statePrefix}HydrateFilter`,
    label: `${config.labelPrefix} hydrate filter`,
    inspector: 'hidden',
    initialValue: {},
  })
  return setHydrateFilterState
}

/** Prefer visible component input rows when hidden Retool picker rows lag. */
function useRowsOverrideState(
  state: CatalogBridgeState<FeatureRow>,
  rows: readonly FeatureRow[],
): CatalogBridgeState<FeatureRow> {
  return useMemo(() => (rows.length > 0 ? { ...state, rows } : state), [rows, state])
}

/** Add RandomRewardPickerBridge prefetch fields to the generic account bridge. */
function useRandomRewardPrefetch(
  core: PickerBridge<RandomRewardOption, RandomRewardPickerFilter, RandomRewardPickerParams>,
): RandomRewardPickerBridge {
  const prefetchStartedRef = useRef(false)
  const { setParams } = core
  const prefetch = useCallback(
    (filter: RandomRewardPickerFilter) => {
      if (prefetchStartedRef.current) return
      prefetchStartedRef.current = true
      setParams(buildRandomRewardParams(filter))
    },
    [setParams],
  )
  const hasPrefetched = prefetchStartedRef.current && !core.isLoading
  return useMemo(() => ({ ...core, hasPrefetched, prefetch }), [core, hasPrefetched, prefetch])
}
