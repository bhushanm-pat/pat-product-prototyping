import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import { coerceGamificationConfigRow } from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigCoerce'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }

export interface RetoolInputs {
  loadedConfig: GamificationConfigListRow | null
  requestedCode: string
  configLoading: boolean
  configError: string | null
  isSaving: boolean
  saveError: string | null
}

/** Read loaded config and editor load/save state from Retool bindings. */
export function useRetoolInputs(): RetoolInputs {
  const [rawConfig] = Retool.useStateObject({
    name: 'loadedConfig',
    label: 'Loaded gamification config',
    description: '{{ url.searchParams.code ? gamificationConfigGet.data : {} }}',
    initialValue: {},
  })
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [configLoading] = Retool.useStateBoolean({
    name: 'configLoading',
    label: 'Config — isFetching',
    description: '{{ gamificationConfigGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [configError] = Retool.useStateString({
    name: 'configError',
    label: 'Config — error message',
    description: "{{ gamificationConfigGet.error ? gamificationConfigGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ gamificationConfigSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ gamificationConfigSave.error ? gamificationConfigSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const c = useEditorLoadContract({
    requestedCode,
    isLoading: configLoading,
    loadErrorRaw: configError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedConfig: useMemo(() => coerceGamificationConfigRow(rawConfig), [rawConfig]),
    requestedCode: c.requestedCode,
    configLoading: c.isLoading,
    configError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
  }
}
