/**
 * Editor state hook for the PlacePuzzleTemplateEditor. Bundles the
 * load/save state, the editable entity, the dirty-aware shell, the
 * leave-dirty dialog, the picker config, and the catalog bridges —
 * mirrors `useEditorState` in questline-template / chain-offer-template
 * so the root component body stays under the 85-line lint cap.
 */

import { useCallback, useMemo, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  ALL_REWARD_TYPES,
  DEFAULT_REWARD_LIMITS,
  type Reward,
  type RewardPickerConfig,
  type RewardType,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import {
  useConfirmDialog,
  useEditableEntity,
  useRetoolCopyBridge,
  useRetoolLoadState,
  useRetoolSaveState,
  useRetoolShell,
  toRetoolSerializableObject,
  type ConfirmDialogController,
  type EditableEntity,
  type LoadStatus,
  type RetoolCopyBridge,
  type RetoolShell,
  type SaveState,
} from '@/backoffice/retool/shared/retool'
import {
  buildSavePayload,
  collectDraftAtoms,
  type AtomSlot,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/helpers'
import { usePlacePuzzleFormOutputs, usePlacePuzzleInputs, type PlacePuzzleRetoolInputs } from './retoolBridge'
import { duplicateTemplate } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/duplicate'
import {
  EMPTY_TEMPLATE,
  type PlacePuzzleTemplate,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/model/types'
import {
  hasTemplateErrors,
  validateTemplate,
  type TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'

/** Save-payload envelope sent to the Retool save handler.
 *  The handler runs the two-phase chain: rewardAtomsSave → splice
 *  rewardCodes → placePuzzleTemplatesSave. */
export interface PlacePuzzleFormState {
  placePuzzleTemplate: ReturnType<typeof buildSavePayload>
  atoms: Reward[]
  atomSlots: SaveSlotDescriptor[]
}

/** Where one draft atom lives so the save handler can splice the
 *  generated rewardCode back into the right `levels[i].rewardCodes[j]`
 *  slot of the wire payload. */
export interface SaveSlotDescriptor {
  levelIndex: number
  rewardIndex: number
}

/** Per-level reward types that the prod retool MetaGameLevelRewardsModal
 *  exposes (RewardItemsModuleShin visibleTypes config). */
const PUZZLE_LEVEL_REWARD_TYPES: readonly RewardType[] = ALL_REWARD_TYPES.filter(
  (t) => t !== 'meta_game_progress_points' && t !== 'random_reward' && t !== 'cross_brand' && t !== 'third_party',
)

/** Public surface of the editor state hook. */
export interface PlacePuzzleEditorState {
  entity: EditableEntity<PlacePuzzleTemplate>
  errors: TemplateErrors
  inputs: PlacePuzzleRetoolInputs
  catalogs: PlacePuzzleRetoolInputs['catalogs']
  pickerConfig: RewardPickerConfig
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<PlacePuzzleTemplate>
  leaveDialog: ConfirmDialogController
  removeLevelDialog: ConfirmDialogController
  removeTargetDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onDuplicate: () => void
  onRetryLoad: () => void
}

/** Assemble every piece of editor state. */
export function useEditorState(): PlacePuzzleEditorState {
  const inputs = usePlacePuzzleInputs()
  const outs = usePlacePuzzleFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useTemplateEntity(inputs, outs)

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const removeLevelDialog = useConfirmDialog('remove-level-dialog')
  const removeTargetDialog = useConfirmDialog('remove-target-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this place-puzzle template? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<PlacePuzzleTemplate>({
    raw: inputs.loadedTemplate,
    isLoading: inputs.templateLoading,
    error: inputs.templateError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateTemplate(entity.value), [entity.value])

  const pickerConfig = usePickerConfig(inputs.catalogs, inputs.randomRewardsPrizeTableRewardEnabled)
  const onDuplicate = useCallback(() => {
    entity.setValue((prev) => duplicateTemplate(prev))
  }, [entity])

  return {
    entity,
    errors,
    inputs,
    catalogs: inputs.catalogs,
    pickerConfig,
    save,
    shell,
    status,
    leaveDialog,
    removeLevelDialog,
    removeTargetDialog,
    copyBridge,
    onDuplicate,
    onRetryLoad,
  }
}

/** Build the editable entity (extracted so the root hook stays small). */
function useTemplateEntity(
  inputs: PlacePuzzleRetoolInputs,
  outs: ReturnType<typeof usePlacePuzzleFormOutputs>,
): ReturnType<typeof useEditableEntity<PlacePuzzleTemplate, RetoolNS.SerializableObject>> {
  return useEditableEntity<PlacePuzzleTemplate, RetoolNS.SerializableObject>({
    loaded: inputs.loadedTemplate,
    empty: EMPTY_TEMPLATE,
    keyOf: useCallback((t: PlacePuzzleTemplate) => t.templateCode, []),
    validate: useCallback((t: PlacePuzzleTemplate) => !hasTemplateErrors(validateTemplate(t)), []),
    buildPayload: useCallback((t: PlacePuzzleTemplate) => buildPlacePuzzleFormState(t), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}

/** Memoize the RewardPicker config used by every level's modal. */
function usePickerConfig(
  catalogs: PlacePuzzleRetoolInputs['catalogs'],
  randomRewardEnabled: boolean,
): RewardPickerConfig {
  return useMemo<RewardPickerConfig>(
    () => ({
      ...DEFAULT_REWARD_LIMITS,
      maxRandomRewards: 1,
      visibleTypes: randomRewardEnabled ? [...PUZZLE_LEVEL_REWARD_TYPES, 'random_reward'] : PUZZLE_LEVEL_REWARD_TYPES,
      catalogs: {
        offerPicker: catalogs.offerPicker,
        xpVariantPicker: catalogs.xpVariantPicker,
        randomRewardPicker: catalogs.randomRewardPicker,
        gamePicker: catalogs.gamePicker,
      },
    }),
    [catalogs, randomRewardEnabled],
  )
}

/** Build the wire `formState` envelope (template + atoms + atomSlots). */
function buildPlacePuzzleFormState(t: PlacePuzzleTemplate): RetoolNS.SerializableObject {
  const slots = collectDraftAtoms(t)
  const atoms = slots.map((s) => s.atom)
  const atomSlots: SaveSlotDescriptor[] = slots.map((s: AtomSlot) => ({
    levelIndex: s.levelIndex,
    rewardIndex: s.rewardIndex,
  }))
  const formState: PlacePuzzleFormState = {
    placePuzzleTemplate: buildSavePayload(t),
    atoms,
    atomSlots,
  }
  return toRetoolSerializableObject(formState)
}
