/**
 * Retool state bridge for LoyaltySystemEditor.
 *
 * Split from the editor component to keep every file under the 500-line cap.
 * All catalog bindings + config-var flag plumbing lives here.
 *
 * Every `Retool.useStateX` / `useEventCallback` call uses string-literal
 * arguments — retool-ccl's build scan extracts names at compile time.
 */

import {
  useEditorLoadContract,
  useRetoolCatalogBridge,
  useRetoolFormOutputs,
  type CatalogBridge,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'
import { useGamePickerBridge, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import {
  useXpVariantIdPickerBridge,
  type XpVariantIdPickerBridge,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { Retool } from '@tryretool/custom-component-support'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
import { useMemo } from 'react'
import type { GameCatalogOption } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/EventsTab'
import {
  coerceLoadedSystem,
  type LoyaltySystem,
  type PlacementTemplateOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'

/** One row from the `loyaltyTagsDictionaryList` catalog. */
export interface TagDictionaryOption {
  name: string
}

/** Inputs surface handed to the editor. */
export interface RetoolInputs {
  loadedSystem: LoyaltySystem | null
  requestedCode: string
  systemLoading: boolean
  systemError: string | null
  isSaving: boolean
  saveError: string | null
  xpVariants: XpVariantIdPickerBridge
  placementTemplates: CatalogBridge<PlacementTemplateOption>
  gameSuppliers: CatalogBridge<GameCatalogOption>
  gameTypes: CatalogBridge<GameCatalogOption>
  tagsDictionary: CatalogBridge<TagDictionaryOption>
  gamePicker: GamePickerBridge
}

/** Prod feature flags surfaced as typed booleans. */
export interface RetoolFlags {
  taggingEnabled: boolean
  timeBoxedEnabled: boolean
  subLevelsEnabled: boolean
  contestJoinEnabled: boolean
  levelUpEnabled: boolean
  benefitsEnabled: boolean
  encouragementsEnabled: boolean
}

/** Bridge hook for every catalog + the loaded-system envelope. */
export function useRetoolInputs(): RetoolInputs {
  const [rawSystem] = Retool.useStateObject({
    name: 'loadedSystem',
    label: 'Loaded loyalty system',
    description:
      'Bundle to edit. Bind to `{{ url.searchParams.code ? loyaltySystemsGet.data : {} }}` so navigating to the edit page without a `code` param (create mode) receives an empty object instead of a stale object from a previous edit.',
    initialValue: {},
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [systemLoading] = Retool.useStateBoolean({
    name: 'systemLoading',
    label: 'System — isFetching',
    description: '{{ loyaltySystemsGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [systemError] = Retool.useStateString({
    name: 'systemError',
    label: 'System — error message',
    description: "{{ loyaltySystemsGet.error ? loyaltySystemsGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description:
      '{{ loyaltySystemCreate.isFetching || loyaltySystemUpdate.isFetching || loyaltySystemSetAllAccountStatus.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description:
      "{{ loyaltySystemCreate.error?.message ?? loyaltySystemUpdate.error?.message ?? loyaltySystemSetAllAccountStatus.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const xpVariants = useXpVariantIdPickerBridge()
  const placementTemplates = usePlacementTemplatesCatalog()
  const gameSuppliers = useGameSuppliersCatalog()
  const gameTypes = useGameTypesCatalog()
  const tagsDictionary = useTagsDictionaryCatalog()
  const gamePicker = useGamePickerBridge()

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: systemLoading,
    loadErrorRaw: systemError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedSystem: useMemo(() => coerceLoadedSystem(rawSystem), [rawSystem]),
    requestedCode: c.requestedCode,
    systemLoading: c.isLoading,
    systemError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    xpVariants,
    placementTemplates,
    gameSuppliers,
    gameTypes,
    tagsDictionary,
    gamePicker,
  }
}

/** Bridge the placement templates catalog from Retool's `loyaltyPlacementsList` query. */
function usePlacementTemplatesCatalog(): CatalogBridge<PlacementTemplateOption> {
  const [data] = Retool.useStateArray({
    name: 'placementTemplates',
    label: 'Placement templates',
    description: '{{ loyaltyPlacementsList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'placementTemplatesLoading',
    label: 'Placement templates — isFetching',
    description: '{{ loyaltyPlacementsList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'placementTemplatesError',
    label: 'placementTemplates — error message',
    description: "{{ loyaltyPlacementsList.error ? loyaltyPlacementsList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPlacementTemplates' })
  return useRetoolCatalogBridge<PlacementTemplateOption>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Bridge the game-suppliers catalog from Retool's orphan `suppliersPicker` query. */
function useGameSuppliersCatalog(): CatalogBridge<GameCatalogOption> {
  const [data] = Retool.useStateArray({
    name: 'gameSuppliers',
    label: 'Game suppliers catalog',
    description: '{{ suppliersPicker.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'gameSuppliersLoading',
    label: 'Game suppliers — isFetching',
    description: '{{ suppliersPicker.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'gameSuppliersError',
    label: 'gameSuppliers — error message',
    description: "{{ suppliersPicker.error ? suppliersPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchGameSuppliers' })
  return useRetoolCatalogBridge<GameCatalogOption>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the game-types dropdown options. */
function useGameTypesCatalog(): CatalogBridge<GameCatalogOption> {
  const [data] = Retool.useStateArray({
    name: 'gameTypes',
    label: 'Game types catalog',
    description: '{{ gameTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'gameTypesLoading',
    label: 'Game types — isFetching',
    description: '{{ gameTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'gameTypesError',
    label: 'gameTypes — error message',
    description: "{{ gameTypesList.error ? gameTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchGameTypes' })
  return useRetoolCatalogBridge<GameCatalogOption>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the loyalty-tags-dictionary suggestions. */
function useTagsDictionaryCatalog(): CatalogBridge<TagDictionaryOption> {
  const [data] = Retool.useStateArray({
    name: 'tagsDictionary',
    label: 'Tags dictionary',
    description: '{{ loyaltyTagsDictionaryList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'tagsDictionaryLoading',
    label: 'Tags dictionary — isFetching',
    description: '{{ loyaltyTagsDictionaryList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'tagsDictionaryError',
    label: 'tagsDictionary — error message',
    description: "{{ loyaltyTagsDictionaryList.error ? loyaltyTagsDictionaryList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchTagsDictionary' })
  return useRetoolCatalogBridge<TagDictionaryOption>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Expose prod config-var flags as individual booleans. */
export function useRetoolFlags(): RetoolFlags {
  const [taggingEnabled] = Retool.useStateBoolean({
    name: 'taggingEnabled',
    label: 'Feature flag — LoyaltyTaggingEnabled',
    description: '{{ retoolContext.configVars.LoyaltyTaggingEnabled === "true" }}',
    initialValue: true,
  })
  const [timeBoxedEnabled] = Retool.useStateBoolean({
    name: 'timeBoxedEnabled',
    label: 'Feature flag — LoyaltyClubTimeBoxedSystemEnabled',
    description: '{{ retoolContext.configVars.LoyaltyClubTimeBoxedSystemEnabled === "true" }}',
    initialValue: true,
  })
  const [subLevelsEnabled] = Retool.useStateBoolean({
    name: 'subLevelsEnabled',
    label: 'Feature flag — LoyaltyClubSubLevelsEnabled',
    description: '{{ retoolContext.configVars.LoyaltyClubSubLevelsEnabled === "true" }}',
    initialValue: true,
  })
  const [contestJoinEnabled] = Retool.useStateBoolean({
    name: 'contestJoinEnabled',
    label: 'Feature flag — LoyaltyClubContestJoinTriggerEnabled',
    description: '{{ retoolContext.configVars.LoyaltyClubContestJoinTriggerEnabled === "true" }}',
    initialValue: true,
  })
  const [levelUpEnabled] = Retool.useStateBoolean({
    name: 'levelUpEnabled',
    label: 'Feature flag — LoyaltyClubLevelUpEnabled',
    description: '{{ retoolContext.configVars.LoyaltyClubLevelUpEnabled === "true" }}',
    initialValue: true,
  })
  const [benefitsEnabled] = Retool.useStateBoolean({
    name: 'benefitsEnabled',
    label: 'Feature flag — LoyaltyClubBenefitsEnabled',
    description: '{{ retoolContext.configVars.LoyaltyClubBenefitsEnabled === "true" }}',
    initialValue: true,
  })
  const [encouragementsEnabled] = Retool.useStateBoolean({
    name: 'encouragementsEnabled',
    label: 'Feature flag — LoyaltyEncouragementsEnabled',
    description: '{{ retoolContext.configVars.LoyaltyEncouragementsEnabled === "true" }}',
    initialValue: true,
  })
  return {
    taggingEnabled,
    timeBoxedEnabled,
    subLevelsEnabled,
    contestJoinEnabled,
    levelUpEnabled,
    benefitsEnabled,
    encouragementsEnabled,
  }
}
