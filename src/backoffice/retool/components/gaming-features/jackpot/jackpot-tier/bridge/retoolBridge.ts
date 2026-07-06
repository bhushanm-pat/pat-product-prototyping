/**
 * Retool state bridge for JackpotTierEditor.
 *
 * All `Retool.useStateX` / `Retool.useEventCallback` calls live here so the
 * editor file stays focused on UI. Mirrors the editor-state contract
 * (docs/reports/editor-state-contract.md): visible inputs (loadedTier,
 * activePreferenceId, lastSaveResponse), hidden inputs (requestedId,
 * loading, error, isSaving, saveError), hidden outputs (formState, isValid,
 * isDirty).
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  isRecord,
  readNullableNumber,
  useEditorLoadContract,
  useRetoolFormOutputs,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'
import {
  coerceLoadedTier,
  type JackpotTier,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/types'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
import { hydrateTierMustDrop } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/helpers'

/** Visible + hidden inputs the editor reads from the Retool host. */
export interface RetoolInputs {
  loadedTier: JackpotTier | null
  /** Active preference id from the parent screen — used in CREATE mode
   *  to populate `prefId` on the new tier. */
  activePreferenceId: number
  /** Last save response (the save RPC returns
   *  `{ tier, preferenceDisabled }`). The editor surfaces a banner when
   *  `preferenceDisabled === true`. */
  preferenceDisabled: boolean
  requestedId: string
  tierLoading: boolean
  tierError: string | null
  isSaving: boolean
  saveError: string | null
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [rawTier] = Retool.useStateObject({
    name: 'loadedTier',
    label: 'Loaded tier',
    description: 'Tier to edit. Bind to `{{ jackpotTierEditTarget.value ? jackpotTemplateGet.data : {} }}`.',
    initialValue: {},
  })
  const [rawMustDropEnabled] = Retool.useStateBoolean({
    name: 'loadedMustDropEnabled',
    label: 'Loaded must_drop_enabled (derived)',
    description:
      'From `{{ jackpotTemplateGet.data?.must_drop_enabled === true }}`. Per prod JackpotTemplateByIdQuery.sql.',
    initialValue: false,
  })
  const [activePreferenceId] = Retool.useStateNumber({
    name: 'activePreferenceId',
    label: 'Active preference id (parent screen)',
    description:
      'The preference id whose tiers we are editing. Bind to `{{ Number(jackpotActivePreferenceId.value) || 0 }}`.',
    initialValue: 0,
  })
  const [preferenceDisabled] = Retool.useStateBoolean({
    name: 'preferenceDisabled',
    label: 'Preference auto-disabled by last save',
    description:
      'From `{{ jackpotTemplateCreate.data?.preferenceDisabled || jackpotTemplateUpdate.data?.preferenceDisabled }}`. Drives the banner.',
    initialValue: false,
  })

  const contract = useContractInputs()

  return {
    loadedTier: useMemo(() => {
      const base = coerceLoadedTier(rawTier)
      if (base === null) return null
      return hydrateTierMustDrop(base, readMustDropWindow(rawTier), rawMustDropEnabled)
    }, [rawTier, rawMustDropEnabled]),
    activePreferenceId,
    preferenceDisabled,
    ...contract,
  }
}

/** Read the raw Retool `must_drop_window` field before hydrating tier UI state. */
export function readMustDropWindow(rawTier: unknown): number | null {
  if (!isRecord(rawTier) || !('must_drop_window' in rawTier)) return null
  return readNullableNumber(rawTier['must_drop_window'])
}

/** Hidden contract inputs every editor binds. Extracted so the parent
 *  hook stays under the 85-line lint cap. */
function useContractInputs(): {
  requestedId: string
  tierLoading: boolean
  tierError: string | null
  isSaving: boolean
  saveError: string | null
} {
  const [requestedId] = Retool.useStateString({
    name: 'requestedId',
    label: 'Requested id',
    description: '{{ jackpotTierEditTarget.value || "" }}',
    inspector: 'hidden',
    initialValue: '',
  })
  const [tierLoading] = Retool.useStateBoolean({
    name: 'tierLoading',
    label: 'Tier — isFetching',
    description: '{{ jackpotTemplateGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [tierError] = Retool.useStateString({
    name: 'tierError',
    label: 'Tier — error message',
    description: "{{ jackpotTemplateGet.error ? jackpotTemplateGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ jackpotTemplateCreate.isFetching || jackpotTemplateUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ jackpotTemplateCreate.error?.message || jackpotTemplateUpdate.error?.message || '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const c = useEditorLoadContract({
    requestedCode: requestedId,
    isLoading: tierLoading,
    loadErrorRaw: tierError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    requestedId: c.requestedCode,
    tierLoading: c.isLoading,
    tierError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
  }
}
