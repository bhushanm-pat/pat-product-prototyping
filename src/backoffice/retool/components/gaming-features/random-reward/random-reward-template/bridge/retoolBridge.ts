/**
 * Retool state bridge for RandomRewardTemplateEditor.
 *
 * All `Retool.useStateX` / `Retool.useEventCallback` calls live here so the
 * editor file stays focused on UI. See
 * `docs/guides/how-to/build-a-custom-component.md` for the contract.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { coerceRows } from '@/backoffice/retool/shared/array'
import {
  isRecord,
  readNullableString,
  readString,
  useEditorLoadContract,
  useRetoolCatalogBridge,
  useRetoolFormOutputs,
  type CatalogBridge,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'
import {
  useRandomRewardPrizeTablePickerBridge,
  type RandomRewardPrizeTablePickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-prize-table-picker'
import {
  useRandomRewardThemePickerBridge,
  type RandomRewardThemePickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-theme-picker'
import { coerceTagSuggestions } from '@/backoffice/retool/shared/tags/tagSuggestions'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
import {
  coerceLoadedTemplate,
  type MiniGameTypeRow,
  type PlacementTypeRow,
  type RandomRewardTemplate,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { ExistingTemplateRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'

/** Visible + hidden inputs the editor reads from the Retool host.
 *
 *  No brand prop. Brand identity is ambient — load queries filter by brand
 *  inside their SQL CTE using `configVar_BRAND_NAME.value`, and the save
 *  event script reads the same configVar into `additionalScope.brandName`
 *  at trigger time. The React editor stays brand-blind. */
export interface RetoolInputs {
  loadedTemplate: RandomRewardTemplate | null
  instanceCount: number
  existingTemplates: readonly ExistingTemplateRow[]
  tagSuggestions: readonly string[]
  requestedCode: string
  templateLoading: boolean
  templateError: string | null
  isSaving: boolean
  saveError: string | null
  miniGameTypes: CatalogBridge<MiniGameTypeRow>
  miniGameThemes: RandomRewardThemePickerBridge
  prizeTables: RandomRewardPrizeTablePickerBridge
  placementTypes: CatalogBridge<PlacementTypeRow>
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [rawTemplate] = Retool.useStateObject({
    name: 'loadedTemplate',
    label: 'Loaded template',
    description: 'Template to edit. Bind to `{{ url.searchParams.code ? randomRewardTemplatesGet.data : {} }}`.',
    initialValue: {},
  })
  const [instanceCount] = Retool.useStateNumber({
    name: 'instanceCount',
    label: 'Reward-instance count for this template',
    description:
      'Bind to `{{ randomRewardTemplateInstanceCount.data?.count || 0 }}` — drives the Remove Instances button.',
    initialValue: 0,
  })
  const [rawExistingTemplates] = Retool.useStateArray({
    name: 'existingTemplates',
    label: 'Existing template rows',
    description: 'Bind to `{{ randomRewardTemplatesList.data }}` for client-side name uniqueness.',
    initialValue: [],
  })
  const [rawTagsDictionary] = Retool.useStateArray({
    name: 'tagsDictionary',
    label: 'Tags dictionary',
    description: '{{ loyaltyTagsDictionaryList.data }}',
    initialValue: [],
  })

  const contract = useContractInputs()
  const miniGameTypes = useMiniGameTypesCatalog()
  const miniGameThemes = useRandomRewardThemePickerBridge()
  const prizeTables = useRandomRewardPrizeTablePickerBridge()
  const placementTypes = usePlacementTypesCatalog()

  return {
    loadedTemplate: useMemo(() => coerceLoadedTemplate(rawTemplate), [rawTemplate]),
    instanceCount,
    existingTemplates: useMemo(() => coerceExistingTemplates(rawExistingTemplates), [rawExistingTemplates]),
    tagSuggestions: useMemo(() => coerceTagSuggestions(rawTagsDictionary), [rawTagsDictionary]),
    ...contract,
    miniGameTypes,
    miniGameThemes,
    prizeTables,
    placementTypes,
  }
}

/** Five hidden contract inputs every editor binds. */
function useContractInputs(): {
  requestedCode: string
  templateLoading: boolean
  templateError: string | null
  isSaving: boolean
  saveError: string | null
} {
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [templateLoading] = Retool.useStateBoolean({
    name: 'templateLoading',
    label: 'Template — isFetching',
    description: '{{ randomRewardTemplatesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [templateError] = Retool.useStateString({
    name: 'templateError',
    label: 'Template — error message',
    description: "{{ randomRewardTemplatesGet.error ? randomRewardTemplatesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ randomRewardTemplateCreate.isFetching || randomRewardTemplateUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ randomRewardTemplateCreate.error?.message ?? randomRewardTemplateUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const c = useEditorLoadContract({
    requestedCode,
    isLoading: templateLoading,
    loadErrorRaw: templateError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    requestedCode: c.requestedCode,
    templateLoading: c.isLoading,
    templateError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
  }
}

/** Coerce the existingTemplates list rows; drop entries with no name. */
export function coerceExistingTemplates(raw: unknown): readonly ExistingTemplateRow[] {
  return Array.isArray(raw) ? coerceRows(raw, coerceExistingTemplateRow) : []
}

/** Coerce one existing-template catalog row; null means "drop row". */
function coerceExistingTemplateRow(row: unknown): ExistingTemplateRow | null {
  if (!isRecord(row)) return null
  const name = readString(row['name'])
  const code = readNullableString(row['code'])
  return name.length > 0 ? { code, name } : null
}

/** Bridge to the mini-game types catalog query (auto-fired on mount). */
function useMiniGameTypesCatalog(): CatalogBridge<MiniGameTypeRow> {
  const [data] = Retool.useStateArray({
    name: 'miniGames',
    label: 'Mini games',
    description: '{{ miniGameTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'miniGamesLoading',
    label: 'Mini games — isFetching',
    description: '{{ miniGameTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'miniGamesError',
    label: 'Mini games — error message',
    description: "{{ miniGameTypesList.error ? miniGameTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchMiniGames' })
  // miniGameTypesList is scoped to RandomRewardTemplatesEditView (ADR-0001)
  // — Retool auto-fires it on screen mount. ensure() is a no-op.
  return useRetoolCatalogBridge<MiniGameTypeRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
    autoFetched: true,
  })
}

/** Bridge to the placement-types catalog query consumed by the editor. */
function usePlacementTypesCatalog(): CatalogBridge<PlacementTypeRow> {
  const [data] = Retool.useStateArray({
    name: 'placementTypes',
    label: 'Placement types',
    description: '{{ placementTypesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'placementTypesLoading',
    label: 'Placement types — isFetching',
    description: '{{ placementTypesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'placementTypesError',
    label: 'Placement types — error message',
    description: "{{ placementTypesList.error ? placementTypesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchPlacementTypes' })
  // placementTypesList is scoped to RandomRewardTemplatesEditView (ADR-0001)
  // — Retool auto-fires it on screen mount. ensure() is a no-op.
  return useRetoolCatalogBridge<PlacementTypeRow>({
    data,
    isLoading,
    errorMessage,
    onFetch,
    autoFetched: true,
  })
}
