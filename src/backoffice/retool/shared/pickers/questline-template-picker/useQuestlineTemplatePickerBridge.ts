import { Retool } from '@tryretool/custom-component-support'
import {
  coerceAvailability,
  coerceStringifiedFiniteId,
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeState,
} from '@/backoffice/retool/shared/pickers/common'
import { readString } from '@/backoffice/retool/shared/retool'
import type {
  QuestlineTemplateOption,
  QuestlineTemplatePickerBridge,
  QuestlineTemplatePickerFilter,
  QuestlineTemplatePickerParams,
} from './types'

/** Raw row shape returned by questlineTemplatesPicker / questlineTemplatesByCodes. */
interface QuestlineTemplateOptionRow {
  id?: string | number | null
  code?: string | null
  name?: string | null
  displayName?: string | null
  active?: unknown
  isAvailable?: unknown
  totalCount?: number | string | null
}

/** Retool state + event bridge for <QuestlineTemplatePicker>. */
export function useQuestlineTemplatePickerBridge(): QuestlineTemplatePickerBridge {
  const state = useRetoolState()
  const [, setParamsState] = Retool.useStateObject({
    name: 'questlineTemplatePickerParams',
    label: 'Questline template picker — query params',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setHydrateCodesState] = Retool.useStateArray({
    name: 'questlineTemplatePickerHydrateCodes',
    label: 'Questline template picker — codes to hydrate',
    inspector: 'hidden',
    initialValue: [],
  })
  const onFetch = Retool.useEventCallback({
    name: 'fetchQuestlineTemplatePicker',
  })
  const onHydrate = Retool.useEventCallback({
    name: 'hydrateQuestlineTemplateCodes',
  })

  return useDefinedCatalogBridge<
    QuestlineTemplateOptionRow,
    QuestlineTemplateOption,
    QuestlineTemplatePickerFilter,
    QuestlineTemplatePickerParams
  >(catalogBridge, {
    state,
    setParamsState,
    setHydrateCodesState,
    hydrateFilter: { kind: 'none' },
    events: { fetch: onFetch, hydrate: onHydrate },
  })
}

/** Read questline-template picker rows, loading flags, and hydration state. */
function useRetoolState(): CatalogBridgeState<QuestlineTemplateOptionRow> {
  const [rowsRaw] = Retool.useStateArray({
    name: 'questlineTemplatePickerRows',
    label: 'Questline template picker — page rows',
    description: '{{ questlineTemplatesPicker.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isLoading] = Retool.useStateBoolean({
    name: 'questlineTemplatePickerLoading',
    label: 'Questline template picker — isFetching',
    description: '{{ questlineTemplatesPicker.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'questlineTemplatePickerError',
    label: 'Questline template picker — error message',
    description: "{{ questlineTemplatesPicker.error ? questlineTemplatesPicker.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [hydratedRaw] = Retool.useStateArray({
    name: 'questlineTemplatePickerHydrated',
    label: 'Questline template picker — hydrated codes',
    description: '{{ questlineTemplatesByCodes.data }}',
    inspector: 'hidden',
    initialValue: [],
  })
  const [isHydrating] = Retool.useStateBoolean({
    name: 'questlineTemplatePickerHydrating',
    label: 'Questline template picker — hydrating',
    description: '{{ questlineTemplatesByCodes.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [hydrateErrorMessage] = Retool.useStateString({
    name: 'questlineTemplatePickerHydrateError',
    label: 'Questline template picker — hydrate error message',
    description: "{{ questlineTemplatesByCodes.error ? questlineTemplatesByCodes.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  return {
    rows: toCatalogBridgeRows<QuestlineTemplateOptionRow>(rowsRaw),
    isLoading,
    errorMessage,
    hydrated: toCatalogBridgeRows<QuestlineTemplateOptionRow>(hydratedRaw),
    isHydrating,
    hydrateErrorMessage,
  }
}

/** Coerce one Retool row into a typed questline-template option. */
function rowToOption(row: QuestlineTemplateOptionRow, fallbackAvailable: boolean): QuestlineTemplateOption {
  const code = readString(row.code)
  const name = readString(row.name)
  return {
    id: coerceStringifiedFiniteId(row.id),
    code,
    name: name.length > 0 ? name : code,
    displayName: readString(row.displayName),
    active: coerceAvailability(row.active, false),
    isAvailable: coerceAvailability(row.isAvailable, fallbackAvailable),
  }
}

const catalogBridge = defineCatalogBridge<QuestlineTemplateOptionRow, QuestlineTemplateOption>({
  rowToOption,
  getCode: getCatalogOptionCode,
})
