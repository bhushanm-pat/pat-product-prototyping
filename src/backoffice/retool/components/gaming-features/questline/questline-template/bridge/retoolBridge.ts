// Retool hook bridge for QuestlineTemplateEditor. All Retool.useStateX and
// useEventCallback calls live here (literal names only, one per hook).
// retool-ccl's build-time manifest scan follows the AST through this file.

import { Retool } from '@tryretool/custom-component-support'
import { useMemo } from 'react'
import {
  toRetoolSerializableArray,
  useEditorLoadContract,
  useRetoolCatalogBridge,
  useRetoolFormOutputs,
  type CatalogBridge,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'
import { useGamePickerBridge, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import { useOfferPickerBridge, type OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import {
  useRandomRewardPickerBridge,
  type RandomRewardPickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-picker'
import {
  useXpVariantPickerBridge,
  type XpVariantPickerBridge,
} from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { coerceRewardList, type Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { coerceLoadedTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type {
  Quest,
  QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'

export type { Quest }

const noop = (): void => {}

/** Catalog row for the "link back" questline picker. */
export interface QuestlineCatalogRow {
  code: string
  name: string
}

/** Catalog row for chain-offer link picker. */
export interface ChainOfferCatalogRow {
  code: string
  name: string
}

/** Catalog row for placement templates (mirrors GetQLPlacementTemplatesQuery
 *  output shape: id is exposed as `placementTemplateId`, type is uppercase). */
export interface PlacementCatalogRow {
  placementTemplateId: number
  name: string
  type: string
  featureId: string
  themes: readonly string[]
}

/** Catalog row for the questline supplier picker (mirrors prod
 *  GetQLSuppliersQuery: code + title; provider info kept off the React side). */
export interface QuestSupplierRow {
  code: string
  title: string
}

/** Free-form tag dictionary row from prod GetTagsDictionaryQuery. */
export interface TagDictionaryRow {
  name: string
}

/** Reward-details bridge — like a CatalogBridge, but parameterised by the
 *  input array of codes. React calls `loadForCodes([...])` to request
 *  hydration; the hook writes the codes into a hidden Retool state
 *  variable and fires the fetch event so the Retool query handler can
 *  read the codes from that state at trigger time. */
export interface RewardDetailsBridge {
  data: readonly Reward[]
  isLoading: boolean
  loadForCodes: (codes: readonly string[]) => void
}

/** Inputs bundle consumed by the editor.
 *
 *  No brand prop. Brand identity is ambient — load queries filter by brand
 *  inside their SQL CTE using `configVar_BRAND_NAME.value`, and the save
 *  event script reads the same configVar into `additionalScope.brandName`
 *  at trigger time. The React editor stays brand-blind. */
export interface QuestlineRetoolInputs {
  loadedTemplate: QuestlineTemplate | null
  requestedCode: string
  templateLoading: boolean
  templateError: string | null
  isSaving: boolean
  saveError: string | null
  catalogs: {
    /** Purchase-offer-picker bridge — drives the RewardPicker modal,
     *  QuestEventFields PURCHASE_OFFER field, and ActionTargetList
     *  PURCHASE_OFFER target. */
    offerPicker: OfferPickerBridge
    /** XP-variant-picker bridge — drives the RewardPicker XP form modal
     *  + the EARN_LOYALTY_XP quest progress event field. */
    xpVariantPicker: XpVariantPickerBridge
    randomRewardPicker: RandomRewardPickerBridge
    questlineTemplates: CatalogBridge<QuestlineCatalogRow>
    chainOfferTemplates: CatalogBridge<ChainOfferCatalogRow>
    placementTemplates: CatalogBridge<PlacementCatalogRow>
    questSuppliers: CatalogBridge<QuestSupplierRow>
    gameTypes: CatalogBridge<{ code: string }>
    tagsDictionary: CatalogBridge<TagDictionaryRow>
    /** Hydrated details for existing reward codes on load — see prod
     *  `QLTemplateEditToggle.js:19-30` and migration 0017. */
    rewardDetails: RewardDetailsBridge
    /** Shared game picker bridge — drives the quest gameCodes <GamePicker>. */
    gamePicker: GamePickerBridge
  }
}

/** Hidden-output setters returned from the bridge. Re-exported under the
 *  questline-specific name to keep the editor's import surface stable. */
export type QuestlineFormOutputs = RetoolFormOutputs
/** Editor-local alias for the shared form-outputs hook. */
export const useQuestlineFormOutputs = useRetoolFormOutputs

/** Retool bridge for edit-mode questline instance retraction. */
export interface QuestlineRetractInstancesBridge {
  instanceCount: number
  setRetractInstancesCode: (v: string) => void
  fireRetractInstances: () => void
}

// ── Public hook — inputs ──────────────────────────────────────────────────

/** Declares every Retool input state/catalog the editor consumes. */
export function useQuestlineInputs(): QuestlineRetoolInputs {
  const [rawTemplate] = Retool.useStateObject({
    name: 'loadedTemplate',
    label: 'Loaded questline template',
    description: '{{ questlineTemplateEditTarget.value ? questlineTemplatesGet.data : {} }}',
    initialValue: {},
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ questlineTemplateEditTarget.value || '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [templateLoading] = Retool.useStateBoolean({
    name: 'templateLoading',
    label: 'Template — isFetching',
    description: '{{ questlineTemplatesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [templateError] = Retool.useStateString({
    name: 'templateError',
    label: 'Template — error message',
    description: "{{ questlineTemplatesGet.error ? questlineTemplatesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ questlineTemplateCreate.isFetching || questlineTemplateUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ questlineTemplateCreate.error?.message ?? questlineTemplateUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const loadedTemplate = useMemo(() => coerceLoadedTemplate(rawTemplate), [rawTemplate])

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: templateLoading,
    loadErrorRaw: templateError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedTemplate,
    requestedCode: c.requestedCode,
    templateLoading: c.isLoading,
    templateError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    catalogs: useCatalogs(),
  }
}

/** Build the retract-instances bridge (code output + literal Retool event). */
export function useQuestlineRetractInstancesBridge(): QuestlineRetractInstancesBridge {
  const [instanceCount] = Retool.useStateNumber({
    name: 'instanceCount',
    label: 'Questline instance count',
    description: '{{ questlineTemplateInstanceCount.data?.instance_count ?? 0 }}',
    inspector: 'hidden',
    initialValue: 0,
  })
  const [, setRetractInstancesCode] = Retool.useStateString({
    name: 'retractInstancesCode',
    label: 'Questline template code to retract instances by',
    inspector: 'hidden',
    initialValue: '',
  })
  const fireRetractInstances = Retool.useEventCallback({
    name: 'retractInstances',
  })
  return {
    instanceCount: Number.isFinite(instanceCount) ? instanceCount : 0,
    setRetractInstancesCode,
    fireRetractInstances,
  }
}

// ── Private — catalogs ────────────────────────────────────────────────────

/** Wire up every catalog bridge consumed by the editor. */
function useCatalogs(): QuestlineRetoolInputs['catalogs'] {
  return {
    offerPicker: useOfferPickerBridge(),
    xpVariantPicker: useXpVariantPickerBridge(),
    randomRewardPicker: useRandomRewardPickerBridge(),
    questlineTemplates: useQuestlineTemplatesCatalog(),
    chainOfferTemplates: useChainOfferTemplatesCatalog(),
    placementTemplates: usePlacementTemplatesCatalog(),
    questSuppliers: useQuestSuppliersCatalog(),
    gameTypes: useGameTypesCatalog(),
    tagsDictionary: useTagsDictionaryCatalog(),
    rewardDetails: useRewardDetailsCatalog(),
    gamePicker: useGamePickerBridge(),
  }
}

/** Catalog bridge for the questline cross-link picker. */
function useQuestlineTemplatesCatalog(): CatalogBridge<QuestlineCatalogRow> {
  const [data] = Retool.useStateArray({
    name: 'questlineTemplates',
    label: 'Questline templates (for cross-link)',
    description: '{{ questlineTemplatesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'questlineTemplatesLoading',
    label: 'Questline templates — isFetching',
    description: '{{ questlineTemplatesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'questlineTemplatesError',
    label: 'questlineTemplates — error message',
    description: "{{ questlineTemplatesList.error ? questlineTemplatesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchQuestlineTemplates' })
  return useRetoolCatalogBridge<QuestlineCatalogRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the chain-offer cross-link picker. */
function useChainOfferTemplatesCatalog(): CatalogBridge<ChainOfferCatalogRow> {
  const [data] = Retool.useStateArray({
    name: 'chainOfferTemplates',
    label: 'Chain offer templates',
    description: '{{ chainOfferTemplatesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'chainOfferTemplatesLoading',
    label: 'Chain offer templates — isFetching',
    description: '{{ chainOfferTemplatesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'chainOfferTemplatesError',
    label: 'chainOfferTemplates — error message',
    description: "{{ chainOfferTemplatesList.error ? chainOfferTemplatesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchChainOfferTemplates' })
  return useRetoolCatalogBridge<ChainOfferCatalogRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the placement-templates picker. */
function usePlacementTemplatesCatalog(): CatalogBridge<PlacementCatalogRow> {
  const [data] = Retool.useStateArray({
    name: 'placementTemplates',
    label: 'Placement templates',
    description: '{{ placementTemplatesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'placementTemplatesLoading',
    label: 'Placement templates — isFetching',
    description: '{{ placementTemplatesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'placementTemplatesError',
    label: 'placementTemplates — error message',
    description: "{{ placementTemplatesList.error ? placementTemplatesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPlacementTemplates' })
  return useRetoolCatalogBridge<PlacementCatalogRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the quest-suppliers picker. */
function useQuestSuppliersCatalog(): CatalogBridge<QuestSupplierRow> {
  const [data] = Retool.useStateArray({
    name: 'questSuppliers',
    label: 'Quest game suppliers',
    description: '{{ suppliersPicker.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'questSuppliersLoading',
    label: 'Quest suppliers — isFetching',
    description: '{{ suppliersPicker.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'questSuppliersError',
    label: 'questSuppliers — error message',
    description: "{{ suppliersPicker.error ? suppliersPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchQuestSuppliers' })
  return useRetoolCatalogBridge<QuestSupplierRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for the quest game-types picker. */
function useGameTypesCatalog(): CatalogBridge<{ code: string }> {
  const [data] = Retool.useStateArray({
    name: 'questGameTypes',
    label: 'Game types',
    description: '{{ gameTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'questGameTypesLoading',
    label: 'Game types — isFetching',
    description: '{{ gameTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'questGameTypesError',
    label: 'Game types — error message',
    description: "{{ gameTypesList.error ? gameTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchQuestGameTypes' })
  return useRetoolCatalogBridge<{ code: string }>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}

/** Catalog bridge for template tags. Prod feeds this from GetTagsDictionaryQuery. */
function useTagsDictionaryCatalog(): CatalogBridge<TagDictionaryRow> {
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
  return useRetoolCatalogBridge<TagDictionaryRow>({
    data,
    isLoading,
    errorMessage,
    onFetch: noop,
    autoFetched: true,
  })
}

/** Reward-details bridge — fetch existing reward atoms by code on load. */
function useRewardDetailsCatalog(): RewardDetailsBridge {
  const [data] = Retool.useStateArray({
    name: 'rewardDetails',
    label: 'Hydrated reward details (by rewardCode)',
    description: '{{ rewardsByCodes.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'rewardDetailsLoading',
    label: 'Reward details — isFetching',
    description: '{{ rewardsByCodes.isFetching }}',
    initialValue: false,
  })
  const [, setCodesToFetch] = Retool.useStateArray({
    name: 'rewardCodesToFetch',
    label: 'Reward codes to hydrate (set by React before fetch)',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchRewardDetailsByCodes' })
  const loadForCodes = (codes: readonly string[]): void => {
    setCodesToFetch(toRetoolSerializableArray(codes))
    onFetch()
  }
  // List-page row source: hydrated reward atoms come from the rewards table
  // and may include legacy/orphan rows. Coerce per row so one bad row does
  // not crash the editor; coerceReward defaults unknown types to no_win.
  const rewards = useMemo<readonly Reward[]>(() => coerceRewardList(data), [data])
  return {
    data: rewards,
    isLoading,
    loadForCodes,
  }
}
