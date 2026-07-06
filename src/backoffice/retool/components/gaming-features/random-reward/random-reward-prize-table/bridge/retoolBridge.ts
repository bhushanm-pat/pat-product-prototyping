// Retool bridge hooks for the PrizeTableEditor. Kept in a sibling file so
// the main editor stays under the max-lines-per-function (85) and per-file
// (500) lint caps. All `Retool.useStateX({ name })` calls use literal strings
// so retool-ccl's AST scanner picks them up at build time.

import { Retool } from '@tryretool/custom-component-support'
import {
  toRetoolSerializableArray,
  useEditorLoadContract,
  useRetoolFormOutputs,
  type RetoolFormOutputs,
} from '@/backoffice/retool/shared/retool'
import { coerceTagSuggestions } from '@/backoffice/retool/shared/tags/tagSuggestions'
import { useGamePickerBridge, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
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
import { useMemo } from 'react'
import {
  coerceLoadedPrizeTable,
  type PrizeTable,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'

/**
 * Reward-details bridge — hydrates `rewardCodes: string[]` into full
 * `Reward[]` atoms on load. See ADR-0003 § "Load — hydration dance".
 * Mirrors QuestlineTemplateEditor's `RewardDetailsBridge`.
 */
export interface RewardDetailsBridge {
  data: readonly Reward[]
  isLoading: boolean
  loadForCodes: (codes: readonly string[]) => void
}

/** React-facing view of the Retool input props.
 *
 *  No brand prop. Brand identity is ambient — the Retool save event script
 *  reads `configVar_BRAND_NAME.value` directly into `additionalScope.brandName`
 *  at save time, and load queries filter by brand inside their SQL CTE
 *  using the same configVar. The React editor stays brand-blind. */
export interface RetoolInputs {
  loadedPrizeTable: PrizeTable | null
  requestedCode: string
  tableLoading: boolean
  tableError: string | null
  isSaving: boolean
  saveError: string | null
  gamePicker: GamePickerBridge
  offerPicker: OfferPickerBridge
  xpVariantPicker: XpVariantPickerBridge
  randomRewardPicker: RandomRewardPickerBridge
  tagSuggestions: readonly string[]
  metaGameRandomRewardEnabled: boolean
  /** Hydrated Reward[] for codes returned by a GET. See ADR-0003. */
  rewardDetails: RewardDetailsBridge
}

/** Declare every Retool input prop + derive the typed view the editor uses. */
export function useRetoolInputs(): RetoolInputs {
  const [rawTable] = Retool.useStateObject({
    name: 'loadedPrizeTable',
    label: 'Loaded prize table',
    description:
      'Prize table to edit. Bind to `{{ url.searchParams.code ? prizeTablesGet.data : {} }}` so navigating in create mode sees an empty object.',
    initialValue: {},
  })
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [tableLoading] = Retool.useStateBoolean({
    name: 'tableLoading',
    label: 'Prize table — isFetching',
    description: '{{ prizeTablesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [tableError] = Retool.useStateString({
    name: 'tableError',
    label: 'Prize table — error message',
    description: "{{ prizeTablesGet.error ? prizeTablesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ prizeTableCreate.isFetching || prizeTableUpdate.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ prizeTableCreate.error?.message ?? prizeTableUpdate.error?.message ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })
  const tagSuggestions = useTagSuggestions()
  const metaGameRandomRewardEnabled = useMetaGameRandomRewardFlag()

  const gamePicker = useGamePickerBridge()
  const offerPicker = useOfferPickerBridge()
  const xpVariantPicker = useXpVariantPickerBridge()
  const randomRewardPicker = useRandomRewardPickerBridge()
  const rewardDetails = useRewardDetailsBridge()

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: tableLoading,
    loadErrorRaw: tableError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedPrizeTable: useMemo(() => coerceLoadedPrizeTable(rawTable), [rawTable]),
    requestedCode: c.requestedCode,
    tableLoading: c.isLoading,
    tableError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    gamePicker,
    offerPicker,
    xpVariantPicker,
    randomRewardPicker,
    tagSuggestions,
    metaGameRandomRewardEnabled,
    rewardDetails,
  }
}

/** Read prod tags dictionary rows and expose TagEditor suggestions. */
function useTagSuggestions(): readonly string[] {
  const [rawTagsDictionary] = Retool.useStateArray({
    name: 'tagsDictionary',
    label: 'Tags dictionary',
    description: '{{ loyaltyTagsDictionaryList.data }}',
    initialValue: [],
  })
  return useMemo(() => coerceTagSuggestions(rawTagsDictionary), [rawTagsDictionary])
}

/** Read prod MetaGameRandomRewardEnabled flag from the Retool host. */
function useMetaGameRandomRewardFlag(): boolean {
  const [enabled] = Retool.useStateBoolean({
    name: 'metaGameRandomRewardEnabled',
    label: 'Meta-game random reward enabled',
    description:
      "{{ configVar_MetaGameRandomRewardEnabled.value === true || configVar_MetaGameRandomRewardEnabled.value === 'true' }}",
    initialValue: false,
  })
  return enabled
}

/**
 * Hydrate `rewardCodes: string[]` into editable `Reward[]` atoms on load.
 * React calls `loadForCodes([...])`; the hook writes the codes into a hidden
 * Retool state variable then fires `fetchRewardDetailsByCodes` so the
 * `rewardsByCodes` Retool query can read the codes from that state at
 * trigger time. Mirrors questline-template/retoolBridge.ts:useRewardDetailsCatalog.
 */
function useRewardDetailsBridge(): RewardDetailsBridge {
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
  const onFetch = Retool.useEventCallback({
    name: 'fetchRewardDetailsByCodes',
  })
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
