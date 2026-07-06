/**
 * Retool state bridge for JackpotPreferenceEditor.
 *
 * Visible inputs: loadedPreference, tierRows (the embedded tier table
 * data), tagsCatalog (all_tags from products tags query), suppliersCatalog
 * (all_suppliers from products suppliers query), activeCurrency from
 * parent.
 * Hidden inputs: requestedId, prefLoading, prefError, isSavingPref,
 * savePrefError, isSavingChances, saveChancesError, etc.
 * Hidden outputs: formState, formStateJson, isValid, isDirty, plus the chances payload
 * for the embedded tiers-table save event.
 */

import { useCallback, useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { coerceRows } from '@/backoffice/retool/shared/array'
import { coerceRowList } from '@/backoffice/retool/shared/list'
import {
  useEditorLoadContract,
  useRetoolCatalogBridge,
  useRetoolFormOutputs,
  type CatalogBridge,
} from '@/backoffice/retool/shared/retool'
import {
  coerceEmbeddedTier,
  coerceLoadedPreference,
  type EmbeddedTierRow,
  type JackpotPreference,
  type PreferenceCurrency,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'

/** Visible + hidden inputs the editor reads from the Retool host. */
export interface RetoolInputs {
  loadedPreference: JackpotPreference | null
  tierRows: readonly EmbeddedTierRow[]
  /** Active currency from the parent screen — defaults the create form. */
  activeCurrency: PreferenceCurrency
  tagsCatalog: CatalogBridge<string>
  suppliersCatalog: CatalogBridge<string>
  fetchTags: () => void
  fetchSuppliers: () => void
  requestedId: string
  prefLoading: boolean
  prefError: string | null
  isSaving: boolean
  saveError: string | null
  isSavingChances: boolean
  saveChancesError: string | null
  preferenceDisabledFromLastTierSave: boolean
}

/** Hidden output setters used by the editor + tier-table save flow. */
export interface RetoolOutputs {
  setFormState: (v: RetoolNS.SerializableObject) => void
  setIsValid: (v: boolean) => void
  setIsDirty: (v: boolean) => void
  /** Hidden output the fetchTiers/saveChances events read to preserve prod
   *  TiersShowInactive filtering across tier reloads. */
  setTiersShowInactive: (v: string) => void
  /** Hidden output the editTier event reads for tier-screen handoff. */
  setSelectedTierId: (v: string) => void
  /** Hidden output the saveChances event reads — payload mirrors
   *  TUpdateJackpotTemplateChancesRequest. */
  setChancesPayload: (v: RetoolNS.SerializableObject) => void
}

/** Read every visible + hidden input the editor needs. */
export function useRetoolInputs(): RetoolInputs {
  const [rawPreference] = Retool.useStateObject({
    name: 'loadedPreference',
    label: 'Loaded preference',
    description:
      "Bind to `{{ (url.searchParams.id || url.searchParams.preferenceId || '') !== '' ? jackpotPreferenceGet.data : {} }}`.",
    initialValue: {},
  })
  const [rawTiers] = Retool.useStateArray({
    name: 'tierRows',
    label: 'Embedded tier rows',
    description: 'Bind to `{{ jackpotTemplatesList.data }}`.',
    initialValue: [],
  })
  const [activeCurrency] = Retool.useStateString({
    name: 'activeCurrency',
    label: 'Active currency from list page',
    description: 'Bind to `{{ jackpotCurrency.value }}`. Used as the create-mode default.',
    initialValue: 'GC',
  })
  const [preferenceDisabledFromLastTierSave] = Retool.useStateBoolean({
    name: 'preferenceDisabledFromLastTierSave',
    label: 'Preference auto-disabled by last tier save',
    description:
      'Bind to `{{ jackpotTemplateCreate.data?.preferenceDisabled || jackpotTemplateUpdate.data?.preferenceDisabled }}`.',
    initialValue: false,
  })

  const contract = useContractInputs()
  const tagsCatalog = useTagsCatalog()
  const suppliersCatalog = useSuppliersCatalog()

  return {
    loadedPreference: useMemo(() => coerceLoadedPreferenceInput(rawPreference), [rawPreference]),
    tierRows: useMemo(() => coerceTierRows(rawTiers), [rawTiers]),
    activeCurrency: activeCurrency === 'SC' ? 'SC' : 'GC',
    tagsCatalog: tagsCatalog.bridge,
    suppliersCatalog: suppliersCatalog.bridge,
    fetchTags: tagsCatalog.onFetch,
    fetchSuppliers: suppliersCatalog.onFetch,
    preferenceDisabledFromLastTierSave,
    ...contract,
  }
}

/** Coerce Retool's scalar row, columnar SQL data, or wrapped query envelope. */
function coerceLoadedPreferenceInput(raw: unknown): JackpotPreference | null {
  const direct = coerceLoadedPreference(raw)
  if (direct !== null) return direct
  return coerceRowList(raw, coerceLoadedPreference)[0] ?? null
}

/** Hidden contract inputs every editor binds. */
function useContractInputs(): {
  requestedId: string
  prefLoading: boolean
  prefError: string | null
  isSaving: boolean
  saveError: string | null
  isSavingChances: boolean
  saveChancesError: string | null
} {
  const [requestedId] = Retool.useStateString({
    name: 'requestedId',
    label: 'Requested id',
    description: "{{ url.searchParams.id || url.searchParams.preferenceId || '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [prefLoading] = Retool.useStateBoolean({
    name: 'prefLoading',
    label: 'Preference — isFetching',
    description: '{{ jackpotPreferenceGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [prefError] = Retool.useStateString({
    name: 'prefError',
    label: 'Preference — error message',
    description: "{{ jackpotPreferenceGet.error ? jackpotPreferenceGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ jackpotPreferenceCreate.isFetching || jackpotPreferenceUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ jackpotPreferenceCreate.error?.message || jackpotPreferenceUpdate.error?.message || '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSavingChances] = Retool.useStateBoolean({
    name: 'isSavingChances',
    label: 'Save chances — isFetching',
    description: '{{ jackpotTemplateChancesUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveChancesError] = Retool.useStateString({
    name: 'saveChancesError',
    label: 'Save chances — error message',
    description: "{{ jackpotTemplateChancesUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const c = useEditorLoadContract({
    requestedCode: requestedId,
    isLoading: prefLoading,
    loadErrorRaw: prefError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    requestedId: c.requestedCode,
    prefLoading: c.isLoading,
    prefError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    isSavingChances,
    saveChancesError: saveChancesError.length > 0 ? saveChancesError : null,
  }
}

/** Tags / suppliers catalog wrapper — bridge plus its `onFetch` event. */
interface CatalogState {
  bridge: CatalogBridge<string>
  onFetch: () => void
}

/** Bridge to the products tags catalog (orphan; refetched on mount). */
function useTagsCatalog(): CatalogState {
  const [data] = Retool.useStateArray({
    name: 'tagsCatalog',
    label: 'Tags catalog',
    description: '{{ jackpotProductsTagsList.data?.all_tags ?? [] }} — flattened array of available tags.',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'tagsCatalogLoading',
    label: 'Tags catalog — isFetching',
    description: '{{ jackpotProductsTagsList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'tagsCatalogError',
    label: 'Tags catalog — error message',
    description: "{{ jackpotProductsTagsList.error ? jackpotProductsTagsList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchProductsTags' })
  const bridge = useRetoolCatalogBridge<string>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
  return { bridge, onFetch }
}

/** Bridge to the products suppliers catalog. */
function useSuppliersCatalog(): CatalogState {
  const [data] = Retool.useStateArray({
    name: 'suppliersCatalog',
    label: 'Suppliers catalog',
    description: '{{ jackpotProductsSuppliersList.data?.all_suppliers ?? [] }} — flattened array of supplier codes.',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'suppliersCatalogLoading',
    label: 'Suppliers catalog — isFetching',
    description: '{{ jackpotProductsSuppliersList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'suppliersCatalogError',
    label: 'Suppliers catalog — error message',
    description: "{{ jackpotProductsSuppliersList.error ? jackpotProductsSuppliersList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchProductsSuppliers' })
  const bridge = useRetoolCatalogBridge<string>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
  return { bridge, onFetch }
}

/** Coerce the embedded tier-rows array; drop malformed rows silently. */
function coerceTierRows(raw: unknown): readonly EmbeddedTierRow[] {
  return Array.isArray(raw) ? coerceRows(raw, coerceEmbeddedTier) : []
}

/** Hidden outputs: formState, formStateJson, isValid, isDirty, tiersShowInactive, selectedTierId, chancesPayload. */
export function useRetoolOutputs(): RetoolOutputs {
  const { setFormState, setIsValid, setIsDirty } = useRetoolFormOutputs()
  const [, setFormStateJson] = Retool.useStateString({
    name: 'formStateJson',
    label: 'Form state JSON',
    description:
      'String mirror of formState. Save event reads this first because Retool object outputs can lag custom-component updates.',
    inspector: 'hidden',
    initialValue: '',
  })
  const [, setTiersShowInactive] = Retool.useStateString({
    name: 'tiersShowInactive',
    label: 'Show inactive tiers (output)',
    description:
      'Mirrors prod TiersShowInactive.value; fetchTiers/saveChances pass it as jackpotTemplatesList.showInactive.',
    inspector: 'hidden',
    initialValue: '',
  })
  const [, setChancesPayload] = Retool.useStateObject({
    name: 'chancesPayload',
    label: 'Chances payload (saveChances event reads this)',
    description:
      'TUpdateJackpotTemplateChancesRequest. Pass via additionalScope.payload to jackpotTemplateChancesUpdate.',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setSelectedTierId] = Retool.useStateString({
    name: 'selectedTierId',
    label: 'Selected tier id',
    description: 'Tier id selected by the embedded tier table. editTier event copies it to jackpotTierEditTarget.',
    inspector: 'hidden',
    initialValue: '',
  })
  const setPreferenceFormState = useCallback(
    (v: RetoolNS.SerializableObject) => {
      setFormState(v)
      setFormStateJson(JSON.stringify(v))
    },
    [setFormState, setFormStateJson],
  )

  return {
    setFormState: setPreferenceFormState,
    setIsValid,
    setIsDirty,
    setTiersShowInactive,
    setSelectedTierId,
    setChancesPayload,
  }
}
