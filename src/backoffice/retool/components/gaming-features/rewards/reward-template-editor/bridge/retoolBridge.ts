/**
 * Retool state bridge for RewardTemplateEditor.
 *
 * All `Retool.useStateX` + `Retool.useEventCallback` calls live here so the
 * editor file stays focused on the UI. Splitting the bridge out also keeps
 * retool-ccl's manifest-scan surface (the `name` literals it reads at build
 * time) in a single place a reviewer can scan quickly.
 *
 * The three parts:
 *
 *   1. `useRetoolInputs` — visible inputs (bundle, catalogs) + hidden
 *      inputs that feed the load/save/error state machines.
 *   2. `useRetoolFormOutputs` — three hidden setters used by
 *      `useEditableEntity` to push formState / isValid / isDirty to the
 *      host on every edit.
 *   3. `useCatalogInputs` — four catalog bridges with data+loading+error.
 *
 * See `docs/reports/editor-state-contract.md` for the bindings the Retool
 * app JSON must wire to each named prop.
 */

import { useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useEditorLoadContract, useRetoolFormOutputs, type RetoolFormOutputs } from '@/backoffice/retool/shared/retool'
import { useGamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'

export { useRetoolFormOutputs }
export type { RetoolFormOutputs }
import { useOfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import { useRandomRewardPickerBridge } from '@/backoffice/retool/shared/pickers/random-reward-picker'
import { useXpVariantPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import {
  coerceLoadedBundle,
  type RewardBundle,
  type RewardPickerConfig,
} from '@/backoffice/retool/shared/pickers/rewards-picker'

/** The complete input surface — every visible and hidden prop the editor
 *  reads from the Retool host. */
export interface RetoolInputs {
  loadedBundle: RewardBundle | null
  brandName: string
  noLossEnabled: boolean
  requestedCode: string
  bundleLoading: boolean
  bundleError: string | null
  isSaving: boolean
  saveError: string | null
  catalogs: RewardPickerConfig['catalogs']
}

/** The contract between Retool and this component. Every binding is listed
 *  in `description` so the Retool-side inspector tells the user what to wire
 *  up — retool-ccl's manifest scan picks these up at build time. */
export function useRetoolInputs(): RetoolInputs {
  // Visible prop: the loaded bundle. Coerced to RewardBundle | null on read
  // so downstream code sees a typed value and doesn't need to re-validate.
  const [rawBundle] = Retool.useStateObject({
    name: 'bundle',
    label: 'Loaded bundle',
    description:
      'Bundle to edit. Bind to `{{ url.searchParams.code ? rewardTemplatesGet.data : {} }}` so navigating to the edit page without a `code` param (create mode) receives an empty object instead of a stale object from a previous edit.',
    initialValue: {},
  })

  // Hidden input: the requested id from the URL. Drives the load-state
  // machine's `new` vs `not-found` distinction (empty → create mode; present
  // but no data → not found).
  const [requestedCode] = Retool.useStateString({
    name: 'requestedCode',
    label: 'Requested code',
    description: "{{ url.searchParams.code ?? '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  // Hidden inputs: load query signals. Bind both .isFetching and .error so
  // the component can distinguish "in flight" from "failed" from "empty".
  const [bundleLoading] = Retool.useStateBoolean({
    name: 'bundleLoading',
    label: 'Bundle — isFetching',
    description: '{{ rewardTemplatesGet.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [bundleError] = Retool.useStateString({
    name: 'bundleError',
    label: 'Bundle — error message',
    description: "{{ rewardTemplatesGet.error ? rewardTemplatesGet.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  // Hidden inputs: save query signals. Drive Save button disabled state +
  // the save-error banner. The save script still reads formState via
  // additionalScope so a mid-flight user edit doesn't corrupt the payload.
  const [isSaving] = Retool.useStateBoolean({
    name: 'isSaving',
    label: 'Save — isFetching',
    description: '{{ rewardBundleSave.isFetching }}',
    inspector: 'hidden',
    initialValue: false,
  })
  const [saveError] = Retool.useStateString({
    name: 'saveError',
    label: 'Save — error message',
    description: "{{ rewardBundleSave.error ? rewardBundleSave.error.message : '' }}",
    inspector: 'hidden',
    initialValue: '',
  })

  const [brandName] = Retool.useStateString({
    name: 'brandName',
    label: 'Brand name',
    description: '{{ configVar_BRAND_NAME.value }}',
    inspector: 'hidden',
    initialValue: 'mcluck',
  })
  const [noLossEnabled] = Retool.useStateBoolean({
    name: 'noLossEnabled',
    label: 'No-loss card rewards enabled',
    description: "{{ configVar_NoLossEnabled.value === true || configVar_NoLossEnabled.value === 'true' }}",
    inspector: 'hidden',
    initialValue: false,
  })

  const catalogs = useCatalogInputs()
  const loadedBundle = useMemo(() => coerceLoadedBundle(rawBundle), [rawBundle])

  const c = useEditorLoadContract({
    requestedCode,
    isLoading: bundleLoading,
    loadErrorRaw: bundleError,
    isSaving,
    saveErrorRaw: saveError,
  })
  return {
    loadedBundle,
    brandName,
    noLossEnabled,
    requestedCode: c.requestedCode,
    bundleLoading: c.isLoading,
    bundleError: c.loadError,
    isSaving: c.isSaving,
    saveError: c.saveError,
    catalogs,
  }
}

/** Wire up the catalog bridges consumed by the RewardPicker. The shared
 *  <GamePicker>, <PurchaseOfferPicker>, <RandomRewardPicker>, and
 *  <XpVariantPicker> bridges each declare their own hidden state props
 *  + paginated search/hydrate plumbing — no generic CatalogBridge here
 *  since prod carries thousands of rows in every catalog. */
function useCatalogInputs(): RewardPickerConfig['catalogs'] {
  const offerPicker = useOfferPickerBridge()
  const xpVariantPicker = useXpVariantPickerBridge()
  const randomRewardPicker = useRandomRewardPickerBridge()
  const gamePicker = useGamePickerBridge()
  return { offerPicker, xpVariantPicker, randomRewardPicker, gamePicker }
}
