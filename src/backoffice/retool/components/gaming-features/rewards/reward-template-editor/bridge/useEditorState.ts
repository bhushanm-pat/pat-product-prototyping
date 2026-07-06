/**
 * Editor state hook for the RewardTemplateEditor. Bundles load/save state,
 * the editable bundle, the dirty-aware shell, the leave-dirty ConfirmDialog,
 * and the Retool host clipboard bridge. Mirrors the random-reward
 * `useEditorState` shape — see `docs/reports/editor-state-contract.md`.
 */

import { useCallback, useMemo, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  canonicalizeForSave,
  DEFAULT_REWARD_LIMITS,
  hasBundleErrors,
  rerank,
  validateBundle,
  type BundleErrors,
  type RewardBundle,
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
  useRetoolFormOutputs,
  useRetoolInputs,
  type RetoolInputs,
} from '@/backoffice/retool/components/gaming-features/rewards/reward-template-editor/bridge/retoolBridge'

const EMPTY_BUNDLE: RewardBundle = {
  code: null,
  name: '',
  active: true,
  claimedExternally: false,
  rewards: [],
}

const VALIDATION_CONFIG = {
  maxRandomRewards: DEFAULT_REWARD_LIMITS.maxRandomRewards,
  gcMax: DEFAULT_REWARD_LIMITS.gcMax,
  scMax: DEFAULT_REWARD_LIMITS.scMax,
}

// Mirrors prod RewardTemplatesContainer.rsx:544 — standalone Reward Templates
// include this base set, hide `gc_coin` for jokio, add `game_credit`/`usd` for
// jokio, and add `card` when NoLossEnabled is true. `no_win` stays out
// (`IncludeNoWin=""` on the same module line).
const TEMPLATE_BASE_VISIBLE_TYPES: readonly RewardType[] = [
  'gc_coin',
  'sc_coin',
  'free_spin',
  'purchase_offer',
  'xp_variant',
  'random_reward',
  'cross_brand',
  'collectible_pack',
  'avatar',
]

/** Resolve Reward Template visible reward types from prod configVar rules. */
export function rewardTemplateVisibleTypes(brandName: string, noLossEnabled: boolean): readonly RewardType[] {
  const isJokio = brandName.toLowerCase() === 'jokio'
  const base = TEMPLATE_BASE_VISIBLE_TYPES.filter((t) => !(isJokio && t === 'gc_coin'))
  return [...base, ...(isJokio ? (['game_credit', 'usd'] as const) : []), ...(noLossEnabled ? (['card'] as const) : [])]
}

/** Everything the editor body needs from its state machine. */
export interface EditorState {
  entity: EditableEntity<RewardBundle>
  errors: BundleErrors
  inputs: RetoolInputs
  pickerConfig: RewardPickerConfig
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<RewardBundle>
  leaveDialog: ConfirmDialogController
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
  onRewardsChange: (rewards: RewardBundle['rewards']) => void
}

/** Single hook that assembles every piece of editor state. */
export function useEditorState(): EditorState {
  const inputs = useRetoolInputs()
  const outs = useRetoolFormOutputs()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })
  const validationConfig = useMemo(() => ({ ...VALIDATION_CONFIG, brandName: inputs.brandName }), [inputs.brandName])

  const entity = useEditableEntity<RewardBundle, RetoolNS.SerializableObject>({
    loaded: inputs.loadedBundle,
    empty: EMPTY_BUNDLE,
    keyOf: useCallback((b: RewardBundle) => b.code, []),
    validate: useCallback(
      (b: RewardBundle) => !hasBundleErrors(validateBundle(b, validationConfig)),
      [validationConfig],
    ),
    buildPayload: useCallback(
      (b: RewardBundle) =>
        toRetoolSerializableObject({
          rewardBundle: canonicalizeForSave(rerank(b)),
          /**
           * Prod Retool sends this root field on `/v1/admin/reward/bundle/save`,
           * but `SaveRewardBundleRequest` only defines `rewardBundle`.
           *
           * The real reward backend already passes `createFreeSpinCampaign=true`
           * internally when saving bundles, so this host-level field is ignored.
           * Keep it here as a documented no-op so swap-day reviewers do not have
           * to rediscover why the prod Retool payload contains it.
           */
          createFreeSpinCampaign: true,
        }),
      [],
    ),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })

  const dirtyRef = useRef(entity.dirty)
  dirtyRef.current = entity.dirty
  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage: 'Leave this reward template? Your edits will be lost.',
    confirm: leaveDialog.ask,
    beforeSave: entity.syncOutputs,
  })

  const status = useRetoolLoadState<RewardBundle>({
    raw: inputs.loadedBundle,
    isLoading: inputs.bundleLoading,
    error: inputs.bundleError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateBundle(entity.value, validationConfig), [entity.value, validationConfig])

  const pickerConfig = useMemo<RewardPickerConfig>(
    () => ({
      ...DEFAULT_REWARD_LIMITS,
      randomRewardActiveOnly: false,
      visibleTypes: rewardTemplateVisibleTypes(inputs.brandName, inputs.noLossEnabled),
      catalogs: inputs.catalogs,
    }),
    [inputs.brandName, inputs.catalogs, inputs.noLossEnabled],
  )

  const onRewardsChange = useCallback((rewards: RewardBundle['rewards']) => entity.patch({ rewards }), [entity])
  return {
    entity,
    errors,
    inputs,
    pickerConfig,
    save,
    shell,
    status,
    leaveDialog,
    copyBridge,
    onRetryLoad,
    onRewardsChange,
  }
}
