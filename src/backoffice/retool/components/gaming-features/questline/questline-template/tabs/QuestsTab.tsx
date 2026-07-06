/**
 * QuestsTab — master-detail editor for the questline's quests. Each row in
 * the list pane is a quest; the right pane reuses `QuestDetail` to edit the
 * selected quest's header, progress event, rewards, and action targets.
 */

import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import type { Reward, RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { useState, type FC } from 'react'
import { QuestDetail } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/quests/QuestDetail'
import {
  addActionTarget,
  addQuest,
  moveQuest,
  removeActionTargetAt,
  removeQuestAt,
  setQuestDraftRewards,
  updateActionTargetAt,
  updateQuestAt,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/helpers'
import { duplicateQuestAt } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/duplicate'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import {
  type ActionTarget,
  type ActionTargetType,
  type Quest,
  type QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

/** Props for `QuestsTab`. */
export interface QuestsTabProps {
  template: QuestlineTemplate
  errors: TemplateErrors
  catalogs: QuestlineRetoolInputs['catalogs']
  pickerConfig: RewardPickerConfig
  removeDialog: ConfirmDialogController
  removeTargetDialog: ConfirmDialogController
  onChange: (next: QuestlineTemplate) => void
}

/** Bundle of edit handlers wired to a quest at a given index. */
interface QuestHandlers {
  patchAt: (i: number, patch: Partial<Quest>) => void
  setDraftRewards: (i: number, rewards: readonly Reward[]) => void
  addTarget: (qi: number, type: ActionTargetType) => void
  removeTarget: (qi: number, ti: number) => void
  changeTarget: (qi: number, ti: number, next: ActionTarget) => void
}

/** Master-detail editor for the questline's quests. */
export const QuestsTab: FC<QuestsTabProps> = ({
  template,
  errors,
  catalogs,
  pickerConfig,
  removeDialog,
  removeTargetDialog,
  onChange,
}) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = template.quests.length === 0 ? -1 : Math.min(selected, template.quests.length - 1)

  const onRemoveAsk = (i: number): void =>
    askRemoveQuest(template, i, removeDialog, (next) => {
      onChange(next)
      if (i <= selected) setSelected(Math.max(0, selected - 1))
    })

  const handlers: QuestHandlers = {
    patchAt: (i, p) => onChange(updateQuestAt(template, i, p)),
    setDraftRewards: (i, r) => onChange(setQuestDraftRewards(template, i, r)),
    addTarget: (qi, type) => onChange(addActionTarget(template, qi, blankActionTarget(type))),
    removeTarget: (qi, ti) => askRemoveTarget(template, qi, ti, removeTargetDialog, onChange),
    changeTarget: (qi, ti, next) => onChange(updateActionTargetAt(template, qi, ti, next)),
  }

  return (
    <MasterDetailSection<Quest>
      flushTop
      sectionTestid='editor-section-quests-list'
      data-testid='quest-list'
      title='Quests'
      subtitle='Each quest tracks a single progress event. Reorder with the arrows; click a row to edit its details.'
      errorMessage={errors.quests}
      errorMessageTestid='quests-banner'
      items={template.quests}
      selectedIndex={safeIdx}
      onSelect={setSelected}
      onAdd={() => onChange(addQuest(template))}
      onRemove={onRemoveAsk}
      onMove={(from, to) => onChange(moveQuest(template, from, to))}
      onDuplicate={(i) => onChange(duplicateQuestAt(template, i))}
      masterTitle='Quests'
      addLabel='Add quest'
      emptyMessage='No quests yet. Add one to start.'
      renderRow={(q, i) => buildQuestRow(q, i, errors)}
      renderDetail={(q, i) => (
        <QuestDetail
          quest={q}
          index={i}
          errors={errors.questsPerIndex.get(i)}
          catalogs={catalogs}
          pickerConfig={pickerConfig}
          onPatch={(p) => handlers.patchAt(i, p)}
          onDraftRewardsChange={(rewards) => handlers.setDraftRewards(i, rewards)}
          onAddActionTarget={(t) => handlers.addTarget(i, t)}
          onRemoveActionTarget={(t) => handlers.removeTarget(i, t)}
          onChangeActionTarget={(t, next) => handlers.changeTarget(i, t, next)}
        />
      )}
    />
  )
}

/** Build the leading + title + subtitle + error flag for one master row. */
function buildQuestRow(
  q: Quest,
  i: number,
  errors: TemplateErrors,
): {
  leading: string
  title: string
  subtitle: string
  hasError: boolean
} {
  const name = q.displayName.length > 0 ? q.displayName : q.name
  const shown = name.length > 0 ? name : `Quest ${String(i + 1)}`
  return {
    leading: leadingIndex(i),
    title: shown,
    subtitle: q.progressEvent,
    hasError: errors.questsPerIndex.has(i),
  }
}

/** Open a confirm dialog and remove the quest at index `i` if confirmed. */
function askRemoveQuest(
  template: QuestlineTemplate,
  i: number,
  dialog: ConfirmDialogController,
  onConfirm: (next: QuestlineTemplate) => void,
): void {
  const q = template.quests[i]
  const name =
    q === undefined
      ? `quest ${String(i + 1)}`
      : q.displayName.length > 0
        ? `"${q.displayName}"`
        : q.name.length > 0
          ? `"${q.name}"`
          : `quest ${String(i + 1)}`
  void dialog
    .ask({
      title: 'Remove this quest?',
      message: `${name} and all its rewards + action targets will be removed. This cannot be undone.`,
      confirmLabel: 'Remove quest',
      cancelLabel: 'Keep it',
      tone: 'warning',
    })
    .then((ok) => {
      if (ok) onConfirm(removeQuestAt(template, i))
    })
}

/** Open a confirm dialog and remove the action target at (qi, ti) if confirmed. */
function askRemoveTarget(
  template: QuestlineTemplate,
  qi: number,
  ti: number,
  dialog: ConfirmDialogController,
  onConfirm: (next: QuestlineTemplate) => void,
): void {
  void dialog
    .ask({
      title: 'Remove this action target?',
      message: 'The action target will be removed from this quest.',
      confirmLabel: 'Remove target',
      cancelLabel: 'Keep it',
      tone: 'warning',
    })
    .then((ok) => {
      if (ok) onConfirm(removeActionTargetAt(template, qi, ti))
    })
}

/** Build a fresh empty action target for the given discriminator type. */
function blankActionTarget(type: ActionTargetType): ActionTarget {
  switch (type) {
    case 'QUESTLINE':
    case 'CHAIN_OFFER':
      return { type, templateCode: '' }
    case 'PURCHASE_OFFER':
      return { type, offerCode: '' }
    case 'URL':
      return { type, url: '' }
    case 'GAME':
      return { type, gameCodes: [], supplierCodes: [], gameTypes: [] }
  }
}
