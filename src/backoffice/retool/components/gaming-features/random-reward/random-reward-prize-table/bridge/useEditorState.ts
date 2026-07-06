/**
 * Editor state hook for the PrizeTableEditor. Bundles the Retool load/save
 * bridges, the editable entity (with reward-detail hydration), the
 * dirty-aware shell, the leave-dirty + regenerate ConfirmDialog
 * controllers, and the cached RewardPicker config. Splitting this out of
 * the editor body keeps the main render function well under the
 * max-lines-per-function lint cap.
 */

import {
  DEFAULT_REWARD_LIMITS,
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
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import { useCallback, useMemo, useRef } from 'react'
import { buildFormState } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/helpers'
import { useRewardHydration } from './hydrate'
import { useRetoolFormOutputs, useRetoolInputs, type RetoolInputs } from './retoolBridge'
import {
  EMPTY_PRIZE_TABLE,
  type PrizeItem,
  type PrizeTable,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import {
  hasPrizeTableErrors,
  validatePrizeTable,
  type PrizeTableErrors,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/validation'

/** Prod parity: RewardItemsModuleShin inside PrizeItemContentContainer.rsx
 *  passes `MaximumRandomRewards="1"` when the feature flag is enabled — one
 *  random-reward pick per prize item (RewardTemplates/Questlines pass 3). */
const MAX_RANDOM_REWARDS = 1
/** Prod `PrizeItemRewardsModule` passes `GCMaxLimit="1000000"`. */
const PRIZE_TABLE_GC_MAX = 1_000_000

const VALIDATION_CONFIG = {
  maxRandomRewards: MAX_RANDOM_REWARDS,
  gcMax: PRIZE_TABLE_GC_MAX,
  scMax: DEFAULT_REWARD_LIMITS.scMax,
}

/** Prod parity: PrizeItemContentContainer.rsx visibleTypes config. */
const BASE_VISIBLE_TYPES: readonly RewardType[] = [
  'gc_coin',
  'sc_coin',
  'free_spin',
  'xp_variant',
  'purchase_offer',
  'random_reward',
  'collectible_pack',
  'avatar_frame',
  'avatar',
  'no_win',
]

/** Mirror prod GameFeatures PrizeItemContentContainer.rsx visibleTypes. */
function prizeTableVisibleTypes(metaGameRandomRewardEnabled: boolean): readonly RewardType[] {
  if (!metaGameRandomRewardEnabled) return BASE_VISIBLE_TYPES
  return [...BASE_VISIBLE_TYPES, 'meta_game_progress_points']
}

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<PrizeTable>
  errors: PrizeTableErrors
  inputs: RetoolInputs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<PrizeTable>
  copyBridge: RetoolCopyBridge
  pickerConfig: RewardPickerConfig
  leaveDialog: ConfirmDialogController
  regenDialog: ConfirmDialogController
  onRetryLoad: () => void
  onItemsChange: (next: PrizeItem[]) => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = usePrizeTableEntity(inputs, outs)

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const regenDialog = useConfirmDialog('regen-confirm-dialog')

  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this prize table? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<PrizeTable>({
    raw: inputs.loadedPrizeTable,
    isLoading: inputs.tableLoading,
    error: inputs.tableError,
    requestedId: inputs.requestedCode,
  })

  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })

  const errors = useMemo(() => validatePrizeTable(entity.value, VALIDATION_CONFIG), [entity.value])

  const pickerConfig = usePickerConfig(inputs)
  const actions = useEditorActions(entity)

  return {
    entity,
    errors,
    inputs,
    save,
    shell,
    status,
    copyBridge,
    pickerConfig,
    leaveDialog,
    regenDialog,
    onRetryLoad,
    onItemsChange: actions.onItemsChange,
  }
}

/** Build the editable entity + run the reward-detail hydration dance. */
function usePrizeTableEntity(
  inputs: RetoolInputs,
  outs: ReturnType<typeof useRetoolFormOutputs>,
): EditableEntity<PrizeTable> {
  const entity = useEditableEntity<PrizeTable, RetoolNS.SerializableObject>({
    loaded: inputs.loadedPrizeTable,
    empty: EMPTY_PRIZE_TABLE,
    keyOf: useCallback((t: PrizeTable) => t.code ?? null, []),
    validate: useCallback((t: PrizeTable) => !hasPrizeTableErrors(validatePrizeTable(t, VALIDATION_CONFIG)), []),
    buildPayload: useCallback((t: PrizeTable) => toRetoolSerializableObject(buildFormState(t)), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  // Hydrate persisted rewardCodes into editable Reward atoms on load.
  // See ADR-0003 § "Load — hydration dance" + hydrate.ts.
  useRewardHydration({
    table: entity.value,
    setValue: entity.setValue,
    rewardDetails: inputs.rewardDetails,
  })

  return entity
}

/** Imperative actions surfaced to the prize-table editor body. */
interface EditorActions {
  onItemsChange: (next: PrizeItem[]) => void
}

/** Build the items-change handler wired to the entity. (Cancel is owned
 *  by the chrome's default handler — see EditorChromeStateContract.) */
function useEditorActions(entity: EditableEntity<PrizeTable>): EditorActions {
  const onItemsChange = useCallback(
    (next: PrizeItem[]) => {
      entity.patch({ prizeItems: next })
    },
    [entity],
  )

  return { onItemsChange }
}

/** Assemble the reward-picker config from the editor's catalog inputs. */
function usePickerConfig(inputs: RetoolInputs): RewardPickerConfig {
  return useMemo<RewardPickerConfig>(
    () => ({
      ...DEFAULT_REWARD_LIMITS,
      gcMax: PRIZE_TABLE_GC_MAX,
      disableFreeSpinIfBonusCode: false,
      maxRandomRewards: MAX_RANDOM_REWARDS,
      randomRewardActiveOnly: true,
      visibleTypes: prizeTableVisibleTypes(inputs.metaGameRandomRewardEnabled),
      catalogs: {
        offerPicker: inputs.offerPicker,
        xpVariantPicker: inputs.xpVariantPicker,
        randomRewardPicker: inputs.randomRewardPicker,
        gamePicker: inputs.gamePicker,
      },
    }),
    [
      inputs.offerPicker,
      inputs.xpVariantPicker,
      inputs.randomRewardPicker,
      inputs.gamePicker,
      inputs.metaGameRandomRewardEnabled,
    ],
  )
}
