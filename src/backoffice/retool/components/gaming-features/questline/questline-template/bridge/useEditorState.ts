/**
 * Editor state hook for the QuestlineTemplateEditor. Bundles load/save state,
 * the editable entity, the dirty-aware shell, the ConfirmDialog controllers,
 * and the catalog bridges — mirrors `useEditorState` in chain-offer-template
 * so every editor follows the same contract and so the root component body
 * stays under the 85-line per-function lint cap.
 */

import { useCallback, useEffect, useMemo } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'
import {
  ALL_REWARD_TYPES,
  DEFAULT_REWARD_LIMITS,
  type Reward,
  type RewardPickerConfig,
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
import { duplicateTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/duplicate'
import {
  collectDraftAtoms,
  buildSavePayload,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/helpers'
import { useRewardHydration } from './hydrate'
import {
  useQuestlineRetractInstancesBridge,
  useQuestlineFormOutputs,
  useQuestlineInputs,
  type QuestlineRetractInstancesBridge,
  type QuestlineRetoolInputs,
} from './retoolBridge'
import {
  EMPTY_TEMPLATE,
  type QuestlineTemplate,
  type SaveQuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import {
  hasTemplateErrors,
  validateTemplate,
  type TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

/** Save-payload envelope passed via `formState` to the Retool save handler.
 *  The handler does the two-phase chain: rewardAtomsSave → splice rewardCodes
 *  → questlineTemplateCreate / questlineTemplateUpdate. See ADR-0003. */
export interface QuestlineFormState {
  questlineTemplate: SaveQuestlineTemplate
  atoms: Reward[]
  atomSlots: AtomSlotDescriptor[]
}

/** Describes where a draft atom lives so the save handler can splice back
 *  the generated rewardCode into the right `quest.rewardCodes[]`
 *  / `milestone.rewardCodes[]` slot. */
export interface AtomSlotDescriptor {
  kind: 'quest' | 'milestone'
  questIndex?: number
  milestoneIndex?: number
  rewardIndex: number
}

/** Reward-picker config used in quest and milestone panes. */
export interface QuestlinePickerConfigs {
  quest: RewardPickerConfig
  milestone: RewardPickerConfig
}

/** Every piece of state the editor body needs. */
export interface QuestlineEditorState {
  entity: EditableEntity<QuestlineTemplate>
  errors: TemplateErrors
  inputs: QuestlineRetoolInputs
  catalogs: QuestlineRetoolInputs['catalogs']
  pickers: QuestlinePickerConfigs
  save: SaveState
  shell: RetoolShell
  status: LoadStatus<QuestlineTemplate>
  leaveDialog: ConfirmDialogController
  removeQuestDialog: ConfirmDialogController
  removeMilestoneDialog: ConfirmDialogController
  removeTargetDialog: ConfirmDialogController
  retractInstancesDialog: ConfirmDialogController
  retractInstances: QuestlineRetractInstancesBridge
  copyBridge: RetoolCopyBridge
  onRetryLoad: () => void
  onDuplicate: () => void
  onRetractInstances: () => void
}

/** Optional callbacks the editor root passes into `useEditorState`. */
interface BuildOptions {
  /** Applied after `onDuplicate` in the root editor — lets the root flip
   *  the active tab back to General when a duplicate fires. */
  onAfterDuplicate?: () => void
}

/** Assemble every piece of editor state. Called once by the top-level
 *  editor component. */
export function useEditorState(opts: BuildOptions = {}): QuestlineEditorState {
  const inputs = useQuestlineInputs()
  const outs = useQuestlineFormOutputs()
  const retractInstances = useQuestlineRetractInstancesBridge()
  const copyBridge = useRetoolCopyBridge()
  const onRetryLoad = Retool.useEventCallback({ name: 'retryLoad' })
  const save = useRetoolSaveState({
    isSaving: inputs.isSaving,
    lastError: inputs.saveError,
  })

  const entity = useTemplateEntity(inputs, outs)

  const { leaveDialog, shell } = useDirtyEditorShell({
    isDirty: entity.dirty,
    confirmMessage: 'Leave this questline template? Your edits will be lost.',
    beforeSave: entity.syncOutputs,
  })
  const removeQuestDialog = useConfirmDialog('remove-quest-dialog')
  const removeMilestoneDialog = useConfirmDialog('remove-milestone-dialog')
  const removeTargetDialog = useConfirmDialog('remove-target-dialog')
  const retractInstancesDialog = useConfirmDialog('qt-remove-instances-dialog')

  const status = useRetoolLoadState<QuestlineTemplate>({
    raw: inputs.loadedTemplate,
    isLoading: inputs.templateLoading,
    error: inputs.templateError,
    requestedId: inputs.requestedCode,
  })

  const errors = useMemo(() => validateTemplate(entity.value), [entity.value])

  const pickers = usePickerConfigs(inputs.catalogs)

  useRewardHydration({
    template: entity.value,
    setValue: entity.setValue,
    rewardDetails: inputs.catalogs.rewardDetails,
  })

  useEffect(() => {
    retractInstances.setRetractInstancesCode(entity.value.templateCode ?? '')
  }, [entity.value.templateCode, retractInstances])

  const { onAfterDuplicate } = opts
  const onDuplicate = useCallback(() => {
    entity.setValue((prev) => duplicateTemplate(prev))
    if (onAfterDuplicate !== undefined) onAfterDuplicate()
  }, [entity, onAfterDuplicate])
  const onRetractInstances = useRetractInstancesPrompt(
    retractInstancesDialog,
    retractInstances,
    entity.value.templateCode,
  )

  return {
    entity,
    errors,
    inputs,
    catalogs: inputs.catalogs,
    pickers,
    save,
    shell,
    status,
    leaveDialog,
    removeQuestDialog,
    removeMilestoneDialog,
    removeTargetDialog,
    retractInstancesDialog,
    retractInstances,
    copyBridge,
    onRetryLoad,
    onDuplicate,
    onRetractInstances,
  }
}

/** Build the edit-mode remove-instances confirm flow. */
function useRetractInstancesPrompt(
  dialog: ConfirmDialogController,
  bridge: QuestlineRetractInstancesBridge,
  templateCode: string | null,
): () => void {
  return useCallback(() => {
    if (templateCode === null || templateCode.length === 0 || bridge.instanceCount <= 0) {
      return
    }
    void dialog
      .ask({
        title: 'Remove questline instances?',
        message: `Remove all ${String(bridge.instanceCount)} questline instance(s) issued from this template? This cannot be undone.`,
        confirmLabel: 'Remove instances',
        cancelLabel: 'Keep them',
        tone: 'danger',
      })
      .then((ok) => {
        if (ok) bridge.fireRetractInstances()
      })
  }, [bridge, dialog, templateCode])
}

/** Build the editable entity — split so the root hook stays small. */
function useTemplateEntity(
  inputs: QuestlineRetoolInputs,
  outs: ReturnType<typeof useQuestlineFormOutputs>,
): ReturnType<typeof useEditableEntity<QuestlineTemplate, RetoolNS.SerializableObject>> {
  return useEditableEntity<QuestlineTemplate, RetoolNS.SerializableObject>({
    loaded: inputs.loadedTemplate,
    empty: EMPTY_TEMPLATE,
    keyOf: useCallback((t: QuestlineTemplate) => t.templateCode, []),
    validate: useCallback((t: QuestlineTemplate) => !hasTemplateErrors(validateTemplate(t)), []),
    buildPayload: useCallback((t: QuestlineTemplate) => buildQuestlineFormState(t), []),
    setFormState: outs.setFormState,
    setIsValid: outs.setIsValid,
    setIsDirty: outs.setIsDirty,
  })
}

/** Memoize the RewardPicker configs shared by quest and milestone panes. */
function usePickerConfigs(catalogs: QuestlineRetoolInputs['catalogs']): QuestlinePickerConfigs {
  return useMemo<QuestlinePickerConfigs>(() => {
    const base: RewardPickerConfig = {
      ...DEFAULT_REWARD_LIMITS,
      randomRewardActiveOnly: true,
      visibleTypes: ALL_REWARD_TYPES,
      catalogs: {
        offerPicker: catalogs.offerPicker,
        xpVariantPicker: catalogs.xpVariantPicker,
        randomRewardPicker: catalogs.randomRewardPicker,
        gamePicker: catalogs.gamePicker,
      },
    }
    return { quest: base, milestone: base }
  }, [catalogs])
}

/** Build the wire `formState` envelope (template + atoms + atomSlots). */
function buildQuestlineFormState(t: QuestlineTemplate): RetoolNS.SerializableObject {
  const slots = collectDraftAtoms(t)
  const atoms = slots.map((s) => s.atom)
  const atomSlots: AtomSlotDescriptor[] = slots.map((s) =>
    s.slotKind === 'quest'
      ? { kind: 'quest', questIndex: s.slotIndex, rewardIndex: s.rewardIndex }
      : {
          kind: 'milestone',
          milestoneIndex: s.slotIndex,
          rewardIndex: s.rewardIndex,
        },
  )
  const formState: QuestlineFormState = {
    questlineTemplate: buildSavePayload(t).questlineTemplate,
    atoms,
    atomSlots,
  }
  return toRetoolSerializableObject(formState)
}
