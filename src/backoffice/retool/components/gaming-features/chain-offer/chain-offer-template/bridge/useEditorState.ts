/**
 * Editor state hook for the ChainOfferTemplateEditor. Bundles load/save
 * state, the editable entity, the dirty-aware shell, the ConfirmDialog
 * controllers, the catalog fetches, the picker config, and the reward
 * hydration effect.
 */

import { useCallback, useEffect, useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  DEFAULT_REWARD_LIMITS,
  type RewardPickerConfig,
  type RewardType,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import {
  useConfirmDialog,
  useDirtyEditorShell,
  useEditableEntity,
  useRetoolCopyBridge,
  useRetoolLoadState,
  useRetoolSaveState,
  toRetoolSerializableObject,
  type ConfirmDialogController,
  type EditableEntity,
  type LoadStatus,
  type RetoolCopyBridge,
  type RetoolShell,
  type SaveState,
} from '@/backoffice/retool/shared/retool'
import { buildFormState } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/helpers'
import { useRewardHydration } from './hydrate'
import {
  useDeleteInstancesBridge,
  useRetoolFormOutputs,
  useRetoolInputs,
  type DeleteInstancesBridge,
  type RetoolInputs,
} from './retoolBridge'
import {
  EMPTY_TEMPLATE,
  type ChainOfferTemplate,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import {
  hasTemplateErrors,
  validateTemplate,
  type ChainOfferTemplateErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { useChainOfferCatalogs, type ChainOfferCatalogs } from './useChainOfferCatalogs'

/**
 * FREE-item rewards-picker visible types — prod COTemplateItemsToSave.js maps
 * `third_party` to `THIRD_PARTY` and `card` / `card_reward` to `CARD`; the
 * local save helper already emits those wire types.
 * `cross_brand` and `no_win` are not part of the chain-offer reward set in
 * prod (saveCO.js makes no mention).
 */
const FREE_ITEM_REWARD_TYPES: readonly RewardType[] = [
  'gc_coin',
  'sc_coin',
  'free_spin',
  'xp_variant',
  'random_reward',
  'third_party',
  'collectible_pack',
  'card_reward',
  'avatar_frame',
  'avatar',
  'meta_game_progress_points',
]

/** Every piece of state the editor body needs. */
export interface ChainOfferEditorState {
  entity: EditableEntity<ChainOfferTemplate>
  errors: ChainOfferTemplateErrors
  inputs: RetoolInputs
  catalogs: ChainOfferCatalogs
  pickerConfig: RewardPickerConfig
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<ChainOfferTemplate>
  leaveDialog: ConfirmDialogController
  removeItemDialog: ConfirmDialogController
  /** Confirm dialog gating the destructive "Remove Instances" action shown
   *  in the editor footer in edit mode (mirrors prod
   *  `CODeleteAllInstancesConfirmModal.rsx`). */
  deleteInstancesDialog: ConfirmDialogController
  /** Bridge that exposes the live instance count + the React side-effect that
   *  publishes the loaded template's `code` to the Retool host so the
   *  delete-instances event handler can read it at trigger time. */
  deleteInstances: DeleteInstancesBridge
  /** Click handler for the footer's Remove Instances button — opens the
   *  confirm dialog and fires the `deleteInstances` event when confirmed. */
  onDeleteInstances: () => void
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): ChainOfferEditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const catalogs = useChainOfferCatalogs()
  const copyBridge = useRetoolCopyBridge()
  const deleteInstances = useDeleteInstancesBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useTemplateEntity(inputs, outs, catalogs.mapTypes.data, catalogs.placementTypes.data)

  // Publish the loaded code to Retool's host state so the deleteInstances
  // event script can read it at trigger time without racing React's
  // render cycle.
  useEffect(() => {
    deleteInstances.setDeleteInstancesCode(entity.value.code ?? '')
  }, [deleteInstances, entity.value.code])

  // Hydrate persisted FREE-item rewardCodes into editable atoms on load.
  // Mirrors PrizeTableEditor + QuestlineTemplateEditor — see ADR-0003.
  useRewardHydration({
    template: entity.value,
    setValue: entity.setValue,
    rewardDetails: catalogs.rewardDetails,
  })

  const { leaveDialog, shell } = useDirtyEditorShell({
    isDirty: entity.dirty,
    confirmMessage: 'Leave this chain offer template? Your edits will be lost.',
    beforeSave: entity.syncOutputs,
  })
  const removeItemDialog = useConfirmDialog('chain-remove-item-dialog')
  const deleteInstancesDialog = useConfirmDialog('chain-delete-instances-dialog')
  const onDeleteInstances = useDeleteInstancesPrompt(deleteInstancesDialog, deleteInstances)

  const status = useRetoolLoadState<ChainOfferTemplate>({
    raw: inputs.loaded,
    isLoading: inputs.templateLoading,
    error: inputs.templateError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(
    () =>
      validateTemplate(entity.value, {
        mapTypes: catalogs.mapTypes.data,
        placementTypes: catalogs.placementTypes.data,
      }),
    [entity.value, catalogs.mapTypes.data, catalogs.placementTypes.data],
  )

  const pickerConfig = usePickerConfig(catalogs)
  return {
    entity,
    errors,
    inputs,
    catalogs,
    pickerConfig,
    save,
    shell,
    status,
    leaveDialog,
    removeItemDialog,
    deleteInstancesDialog,
    deleteInstances,
    onDeleteInstances,
    copyBridge,
    onRetryLoad,
  }
}

/** Build the editable-entity hook wired to inputs, outputs, and validators. */
function useTemplateEntity(
  inputs: RetoolInputs,
  outs: ReturnType<typeof useRetoolFormOutputs>,
  mapTypesData: ChainOfferCatalogs['mapTypes']['data'],
  placementTypesData: ChainOfferCatalogs['placementTypes']['data'],
): ReturnType<typeof useEditableEntity<ChainOfferTemplate, RetoolNS.SerializableObject>> {
  return useEditableEntity<ChainOfferTemplate, RetoolNS.SerializableObject>({
    loaded: inputs.loaded,
    empty: EMPTY_TEMPLATE,
    keyOf: useCallback((t: ChainOfferTemplate) => (t.id !== null ? String(t.id) : null), []),
    validate: useCallback(
      (t: ChainOfferTemplate) =>
        !hasTemplateErrors(
          validateTemplate(t, {
            mapTypes: mapTypesData,
            placementTypes: placementTypesData,
          }),
        ),
      [mapTypesData, placementTypesData],
    ),
    buildPayload: useCallback(
      (t: ChainOfferTemplate) =>
        toRetoolSerializableObject(
          buildFormState(t, {
            mapTypes: mapTypesData,
          }),
        ),
      [mapTypesData],
    ),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}

/** Build the click handler for the footer's "Remove Instances" button —
 *  opens the confirm dialog and fires the `deleteInstances` event when the
 *  user confirms removal. */
function useDeleteInstancesPrompt(dialog: ConfirmDialogController, bridge: DeleteInstancesBridge): () => void {
  return useCallback(() => {
    void dialog
      .ask({
        title: 'Remove chain offer instances?',
        message: `Remove all ${String(bridge.instanceCount)} chain offer instance(s) issued from this template? This cannot be undone.`,
        confirmLabel: 'Remove instances',
        cancelLabel: 'Keep them',
        tone: 'danger',
      })
      .then((ok) => {
        if (ok) bridge.fireDeleteInstances()
      })
  }, [dialog, bridge])
}

/** Memoise the RewardPickerConfig fed to FREE items. */
function usePickerConfig(catalogs: ChainOfferCatalogs): RewardPickerConfig {
  return useMemo<RewardPickerConfig>(
    () => ({
      ...DEFAULT_REWARD_LIMITS,
      randomRewardActiveOnly: true,
      visibleTypes: FREE_ITEM_REWARD_TYPES,
      catalogs: {
        offerPicker: catalogs.offerPicker,
        xpVariantPicker: catalogs.xpVariantPicker,
        randomRewardPicker: catalogs.randomRewardPicker,
        gamePicker: catalogs.gamePicker,
      },
    }),
    [catalogs.offerPicker, catalogs.xpVariantPicker, catalogs.randomRewardPicker, catalogs.gamePicker],
  )
}
