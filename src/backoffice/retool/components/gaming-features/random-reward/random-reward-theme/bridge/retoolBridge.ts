/**
 * Retool state bridge for RandomRewardThemeEditor.
 *
 * Every `Retool.useStateX` / `Retool.useEventCallback` call lives here so the
 * editor file stays focused on UI. See
 * `docs/guides/how-to/build-a-custom-component.md` for the contract.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  useEditorLoadContract,
  useRetoolCatalogBridge,
  useRetoolFormOutputs,
  type CatalogBridge,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
import {
  coerceLoadedTheme,
  type MiniGameThemeRef,
  type MiniGameType,
  type RandomRewardTheme,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'

/** Visible + hidden inputs the editor reads from the Retool host. */
export interface RetoolInputs {
  loadedTheme: RandomRewardTheme | null
  requestedCode: string
  themeLoading: boolean
  themeError: string | null
  isSaving: boolean
  saveError: string | null
  miniGames: CatalogBridge<MiniGameType>
  miniGameThemes: CatalogBridge<MiniGameThemeRef>
}

/** Read every visible + hidden input the editor needs from the Retool host. */
export function useRetoolInputs(): RetoolInputs {
  const [rawTheme] = Retool.useStateObject({
    name: 'loadedTheme',
    label: 'Loaded theme',
    description:
      'Theme to edit. Bind to `{{ url.searchParams.code ? randomRewardThemesGet.data : {} }}` so opening the page without a code (create mode) receives an empty object.',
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
    description: '{{ randomRewardThemesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [themeError] = Retool.useStateString({
    name: 'themeError',
    label: 'Theme — error message',
    description: "{{ randomRewardThemesGet.error ? randomRewardThemesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ randomRewardThemeCreate.isFetching || randomRewardThemeUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ randomRewardThemeCreate.error?.message ?? randomRewardThemeUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const miniGames = useMiniGamesCatalog()
  const miniGameThemes = useMiniGameThemesCatalog()

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: themeLoading,
    loadErrorRaw: themeError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedTheme: useMemo(() => coerceLoadedTheme(rawTheme), [rawTheme]),
    requestedCode: c.requestedCode,
    themeLoading: c.isLoading,
    themeError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    miniGames,
    miniGameThemes,
  }
}

/** Bridge to the mini-games catalog query (auto-fired on theme edit screen). */
function useMiniGamesCatalog(): CatalogBridge<MiniGameType> {
  const [data] = Retool.useStateArray({
    name: 'miniGames',
    label: 'Mini-games catalog',
    description: '{{ miniGamesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'miniGamesLoading',
    label: 'Mini-games — isFetching',
    description: '{{ miniGamesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'miniGamesError',
    label: 'Mini-games — error message',
    description: "{{ miniGamesList.error ? miniGamesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchMiniGames' })
  // miniGamesList is scoped to RandomRewardThemeEditView (ADR-0001)
  // — Retool auto-fires it on screen mount. ensure() is a no-op.
  return useRetoolCatalogBridge<MiniGameType>({
    data,
    isLoading,
    errorMessage,
    onFetch,
    autoFetched: true,
  })
}

/** Bridge to the mini-game themes catalog query for clone-from picker. */
function useMiniGameThemesCatalog(): CatalogBridge<MiniGameThemeRef> {
  const [data] = Retool.useStateArray({
    name: 'miniGameThemes',
    label: 'Mini-game themes catalog',
    description: '{{ miniGameThemesList.data }}',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'miniGameThemesLoading',
    label: 'Mini-game themes — isFetching',
    description: '{{ miniGameThemesList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'miniGameThemesError',
    label: 'Mini-game themes — error message',
    description: "{{ miniGameThemesList.error ? miniGameThemesList.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const onFetch = Retool.useEventCallback({ name: 'fetchMiniGameThemes' })
  return useRetoolCatalogBridge<MiniGameThemeRef>({
    data,
    isLoading,
    errorMessage,
    onFetch,
  })
}
