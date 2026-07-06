/**
 * MilestonesTab — master-detail editor for completion-reward milestones. The
 * selected milestone's progress-percentage + reward icon + reward list are
 * rendered on the right; the left pane is a `ListDetail` of milestones.
 */

import { Banner, Field, FieldGrid, ImageUrlSlot, Input, PresetChips } from '@/backoffice/retool/shared/ui'
import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { PresetChip } from '@/backoffice/retool/shared/ui'
import { RewardPicker, type Reward, type RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { useState, type FC } from 'react'
import {
  addMilestone,
  removeMilestoneAt,
  setMilestoneDraftRewards,
  updateMilestoneAt,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/helpers'
import type {
  Milestone,
  QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type {
  MilestoneErrors,
  TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'

const PERCENT_PRESETS: readonly PresetChip<number>[] = [
  { value: 25, label: '25%' },
  { value: 50, label: '50%' },
  { value: 75, label: '75%' },
  { value: 100, label: '100%' },
]

/** Props for `MilestonesTab`. */
export interface MilestonesTabProps {
  template: QuestlineTemplate
  errors: TemplateErrors
  pickerConfig: RewardPickerConfig
  removeDialog: ConfirmDialogController
  onChange: (next: QuestlineTemplate) => void
}

/** Master-detail editor for completion-reward milestones. */
export const MilestonesTab: FC<MilestonesTabProps> = ({ template, errors, pickerConfig, removeDialog, onChange }) => {
  const [selected, setSelected] = useState(0)
  const safeIdx = Math.min(selected, Math.max(0, template.milestones.length - 1))

  const onAdd = (): void => {
    onChange(addMilestone(template))
    setSelected(template.milestones.length)
  }

  const onRemoveAsk = (i: number): void => {
    void removeDialog
      .ask({
        title: 'Remove this milestone?',
        message: `The ${String(template.milestones[i]?.progressRequiredPercentage ?? 0)}% milestone will be removed. This cannot be undone.`,
        confirmLabel: 'Remove milestone',
        cancelLabel: 'Keep it',
        tone: 'warning',
      })
      .then((ok) => {
        if (!ok) return
        onChange(removeMilestoneAt(template, i))
        setSelected((prev) => Math.max(0, Math.min(prev, template.milestones.length - 2)))
      })
  }

  const onPatchAt = (i: number, patch: Partial<Milestone>): void => onChange(updateMilestoneAt(template, i, patch))
  const onSetDraftRewards = (i: number, rewards: readonly Reward[]): void => {
    onChange(setMilestoneDraftRewards(template, i, rewards))
  }

  return (
    <MasterDetailSection<Milestone>
      flushTop
      sectionTestid='editor-section-milestones'
      data-testid='milestone'
      title='Milestones'
      subtitle='Rewards unlocked when the user hits a progress threshold. At least one milestone is required for simple-quest types.'
      errorMessage={errors.milestones}
      errorMessageTestid='milestones-banner'
      items={template.milestones}
      selectedIndex={safeIdx}
      onSelect={setSelected}
      onAdd={onAdd}
      onRemove={onRemoveAsk}
      masterTitle='Milestones'
      addLabel='+ Add milestone'
      emptyMessage='Milestones reward partial progress. Add one to unlock the picker.'
      renderRow={(m, i) => ({
        leading: leadingIndex(i),
        title: `${String(m.progressRequiredPercentage)}% milestone`,
        subtitle: rewardCountLabel(m),
        hasError: hasMilestoneError(errors.milestonesPerIndex.get(i)),
      })}
      renderDetail={(m, i) => (
        <MilestoneFields
          milestone={m}
          index={i}
          errors={errors.milestonesPerIndex.get(i)}
          pickerConfig={pickerConfig}
          onPatch={(p) => onPatchAt(i, p)}
          onDraftRewardsChange={(rewards) => onSetDraftRewards(i, rewards)}
        />
      )}
    />
  )
}

/** Build a "N rewards" subtitle for the milestone master row. */
function rewardCountLabel(m: Milestone): string {
  const n = m.rewardCodes.length + m.draftRewards.length
  if (n === 0) return 'No rewards'
  return `${String(n)} reward${n === 1 ? '' : 's'}`
}

/** True when any field on the milestone has a non-empty error message. */
function hasMilestoneError(e: MilestoneErrors | undefined): boolean {
  if (e === undefined) return false
  return hasPresentMessages([e.progressRequiredPercentage, e.rewardIconUrl, e.rewards])
}

/** Props for the right-pane milestone detail editor. */
interface MilestoneFieldsProps {
  milestone: Milestone
  index: number
  errors: MilestoneErrors | undefined
  pickerConfig: RewardPickerConfig
  onPatch: (p: Partial<Milestone>) => void
  onDraftRewardsChange: (rewards: Reward[]) => void
}

/** Right-pane form for the selected milestone (progress %, icon, rewards). */
const MilestoneFields: FC<MilestoneFieldsProps> = ({
  milestone,
  index,
  errors,
  pickerConfig,
  onPatch,
  onDraftRewardsChange,
}) => {
  const slug = `milestone-${String(index)}`
  return (
    <div className={styles.milestoneDetail}>
      <FieldGrid>
        <Field
          label='Progress %'
          error={errors?.progressRequiredPercentage}
          slug={`${slug}-progress-pct`}
          hint='Triggers when the questline reaches this share of completion.'
        >
          <Input
            data-testid={`${slug}-progress-pct`}
            type='number'
            min={1}
            max={100}
            value={String(milestone.progressRequiredPercentage)}
            onChange={(e) => onPatch({ progressRequiredPercentage: Number(e.target.value) })}
          />
          <PresetChips<number>
            options={PERCENT_PRESETS}
            value={milestone.progressRequiredPercentage}
            onChange={(v) => onPatch({ progressRequiredPercentage: v })}
            label='Quick pick'
            data-testid={`${slug}-progress-presets`}
          />
        </Field>
        <ImageUrlSlot
          label='Reward icon'
          description='Shown next to the unlocked reward.'
          error={errors?.rewardIconUrl}
          value={milestone.rewardIconUrl}
          onChange={(v) => onPatch({ rewardIconUrl: v })}
          data-testid={`${slug}-reward-icon-url`}
        />
      </FieldGrid>
      {milestone.rewardCodes.length > 0 && (
        <Banner data-testid={`${slug}-orphan-rewards`}>
          {String(milestone.rewardCodes.length)} reward
          {milestone.rewardCodes.length === 1 ? '' : 's'} referenced by code only (detail lookup did not return a
          matching row). Saving preserves the reference; remove below to unlink.
        </Banner>
      )}
      {errors?.rewards !== undefined && <Banner data-testid={`${slug}-rewards-banner`}>{errors.rewards}</Banner>}
      <RewardPicker
        value={milestone.draftRewards}
        onChange={onDraftRewardsChange}
        config={pickerConfig}
        data-testid={`${slug}-reward-picker`}
      />
    </div>
  )
}
