/**
 * Retool state bridge for ChainOfferThemeEditor.
 *
 * Every `Retool.useStateX` / `Retool.useEventCallback` call lives here so the
 * editor file stays focused on UI. See
 * `docs/guides/how-to/build-a-custom-component.md` for the contract.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import {
  coerceLoadedTheme,
  type ChainOfferTheme,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }

/** Visible + hidden inputs the editor reads from the Retool host. */
export interface RetoolInputs {
  loaded: ChainOfferTheme | null
  requestedCode: string
  themeLoading: boolean
  themeError: string | null
  isSaving: boolean
  saveError: string | null
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [raw] = Retool.useStateObject({
    name: 'loadedTheme',
    label: 'Loaded chain offer theme',
    description:
      'Bind to `{{ url.searchParams.code ? chainOfferThemesGet.data : {} }}` so new-mode navigations receive an empty object.',
    initialValue: {},
  })

  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [themeLoading] = Retool.useStateBoolean({
    name: 'themeLoading',
    label: 'Theme — isFetching',
    description: '{{ chainOfferThemesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [themeError] = Retool.useStateString({
    name: 'themeError',
    label: 'Theme — error message',
    description: "{{ chainOfferThemesGet.error ? chainOfferThemesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ chainOfferThemeSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ chainOfferThemeSave.error ? chainOfferThemeSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: themeLoading,
    loadErrorRaw: themeError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loaded: useMemo(() => coerceLoadedTheme(raw), [raw]),
    requestedCode: c.requestedCode,
    themeLoading: c.isLoading,
    themeError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
  }
}
