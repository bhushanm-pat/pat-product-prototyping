/**
 * Retool state bridge for XpVariantEditor.
 *
 * Every `Retool.useStateX` / `Retool.useEventCallback` call lives here so the
 * editor file stays focused on UI. See
 * `docs/guides/how-to/build-a-custom-component.md` for the contract.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import { toCatalogBridgeRows } from '@/backoffice/retool/shared/pickers/common'
import {
  coerceLoadedVariant,
  type XpVariantEntity,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/model/types'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }

/** One row from the `loyaltyTagsDictionaryList` catalog. */
export interface TagDictionaryOption {
  name: string
}

/** Visible + hidden inputs the editor reads from the Retool host. */
export interface RetoolInputs {
  loadedVariant: XpVariantEntity | null
  requestedCode: string
  variantLoading: boolean
  variantError: string | null
  isSaving: boolean
  saveError: string | null
  isLocked: boolean
  tagsDictionary: readonly TagDictionaryOption[]
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [rawVariant] = Retool.useStateObject({
    name: 'loadedVariant',
    label: 'Loaded XP variant',
    description:
      'XP variant to edit. Bind to `{{ url.searchParams.code ? xpVariantsGet.data : {} }}` so navigating to create mode without a `code` param receives an empty object instead of a stale object from a previous edit — useStateObject does not reliably accept null updates.',
    initialValue: {},
  })
  const [isLocked] = Retool.useStateBoolean({
    name: 'isLocked',
    label: 'Variant is locked',
    description:
      'true when at least one loyalty system references this variant. Bind to `{{ isLoyaltyXpVariantLocked.data?.locked ?? false }}`. Mirrors prod IsLoyaltyXPVariantLockedQuery.',
    initialValue: false,
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [variantLoading] = Retool.useStateBoolean({
    name: 'variantLoading',
    label: 'Variant — isFetching',
    description: '{{ xpVariantsGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [variantError] = Retool.useStateString({
    name: 'variantError',
    label: 'Variant — error message',
    description: "{{ xpVariantsGet.error ? xpVariantsGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ xpVariantCreate.isFetching || xpVariantUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ xpVariantCreate.error?.message ?? xpVariantUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const tagsDictionary = useTagsDictionaryCatalog()

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: variantLoading,
    loadErrorRaw: variantError,
    isSaving,
    saveErrorRaw: saveError,
  })
  const loadedVariant = useMemo(() => coerceLoadedVariant(rawVariant), [rawVariant])
  return {
    loadedVariant,
    requestedCode: c.requestedCode,
    variantLoading: c.isLoading,
    variantError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    isLocked,
    tagsDictionary,
  }
}

/** Bridge the prod tags dictionary catalog used by the XP variant Multiselect. */
function useTagsDictionaryCatalog(): readonly TagDictionaryOption[] {
  const [data] = Retool.useStateArray({
    name: 'tagsDictionary',
    label: 'Tags dictionary',
    description: '{{ loyaltyTagsDictionaryList.data }}',
    initialValue: [],
  })
  return toCatalogBridgeRows<TagDictionaryOption>(data)
}
