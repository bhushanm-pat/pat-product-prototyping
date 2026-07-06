/**
 * QuestDetail — right-pane form for the selected quest. Three stacked cards:
 * header + progress-event fields, rewards picker, action-target list.
 */

import type { Reward, RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { FC } from 'react'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import {
  type ActionTarget,
  type ActionTargetType,
  type Quest,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { QuestErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'
import { QuestActionTargetsCard, QuestDetailsCard, QuestRewardsCard } from './QuestDetail.sections'

/** Props for `QuestDetail`. */
export interface QuestDetailProps {
  quest: Quest
  index: number
  errors: QuestErrors | undefined
  catalogs: QuestlineRetoolInputs['catalogs']
  pickerConfig: RewardPickerConfig
  onPatch: (patch: Partial<Quest>) => void
  onDraftRewardsChange: (rewards: Reward[]) => void
  onAddActionTarget: (type: ActionTargetType) => void
  onRemoveActionTarget: (index: number) => void
  onChangeActionTarget: (index: number, next: ActionTarget) => void
}

const EMPTY_QUEST_ERRORS: QuestErrors = { actionTargetsPerIndex: new Map() }

/** Right-pane form for the selected quest. */
export const QuestDetail: FC<QuestDetailProps> = ({
  quest,
  index,
  errors,
  catalogs,
  pickerConfig,
  onPatch,
  onDraftRewardsChange,
  onAddActionTarget,
  onRemoveActionTarget,
  onChangeActionTarget,
}) => {
  const slug = `quest-${String(index)}`
  const effErr = errors ?? EMPTY_QUEST_ERRORS
  return (
    <div className={styles.cardStack}>
      <QuestDetailsCard quest={quest} errors={effErr} catalogs={catalogs} slug={slug} onPatch={onPatch} />
      <QuestRewardsCard
        quest={quest}
        errors={effErr}
        slug={slug}
        pickerConfig={pickerConfig}
        onDraftRewardsChange={onDraftRewardsChange}
      />
      <QuestActionTargetsCard
        quest={quest}
        errors={effErr}
        slug={slug}
        catalogs={catalogs}
        onAdd={onAddActionTarget}
        onRemove={onRemoveActionTarget}
        onChange={onChangeActionTarget}
      />
    </div>
  )
}
