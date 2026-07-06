import { type ChangeEvent, type FC } from 'react'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { Field, FieldGrid, Input, Select, Textarea } from '@/backoffice/retool/shared/ui'
import type { ConfigErrors } from '@/backoffice/retool/components/gaming-features/gamification/gamification-config-editor/bridge/useEditorState'
import {
  GAMIFICATION_CONFIG_STATUS_OPTIONS,
  isAchievementFamily,
  isAchievementProgressKind,
  isAchievementRewardType,
  isAchievementRuleKey,
  isAchievementTone,
  isAchievementVisualStyle,
  isGamificationConfigStatus,
  isGamificationConfigSystem,
} from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigUi'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'
import {
  ACHIEVEMENT_FAMILY_OPTIONS,
  ACHIEVEMENT_RULE_OPTIONS,
  ACHIEVEMENT_TONE_OPTIONS,
  ACHIEVEMENT_VISUAL_STYLE_OPTIONS,
  parseAchievementTarget,
  PROGRESS_KIND_OPTIONS,
  REWARD_TYPE_OPTIONS,
  rewardCodeOptionsFor,
  rulesSectionCopyFor,
  SYSTEM_OPTIONS,
} from './GamificationConfigSections.model'

interface SectionProps {
  config: GamificationConfigListRow
  errors: ConfigErrors
  onChange: (patch: Partial<GamificationConfigListRow>) => void
}

type GeneralTextField = 'name' | 'owner' | 'rewardOrOutput'
type RuleTextField = 'triggerSource' | 'rule' | 'description'

/** General metadata fields for one gamification config. */
export const GeneralSection: FC<SectionProps> = ({ config, errors, onChange }) => {
  const onText = (field: GeneralTextField) => (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ [field]: event.target.value })
  }
  const onSystem = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextSystem = event.target.value
    if (isGamificationConfigSystem(nextSystem)) onChange({ system: nextSystem })
  }
  const onStatus = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextStatus = event.target.value
    if (isGamificationConfigStatus(nextStatus)) onChange({ status: nextStatus })
  }
  return (
    <EditorSection
      title='General'
      subtitle='Naming, ownership, and publishing state for this brand instance.'
      flushTop
      data-testid='gamification-config-general'
    >
      <FieldGrid data-testid='gamification-config-general-grid'>
        <Field label='Name' htmlFor='gamification-config-name' error={errors.name} slug='gamification-config-name'>
          <Input
            id='gamification-config-name'
            data-testid='gamification-config-name'
            value={config.name}
            error={errors.name}
            onChange={onText('name')}
          />
        </Field>
        <Field
          label='System'
          htmlFor='gamification-config-system'
          error={errors.system}
          slug='gamification-config-system'
        >
          <Select
            id='gamification-config-system'
            data-testid='gamification-config-system'
            value={config.system}
            error={errors.system}
            options={SYSTEM_OPTIONS}
            onChange={onSystem}
          />
        </Field>
        <Field label='Status' htmlFor='gamification-config-status' slug='gamification-config-status'>
          <Select
            id='gamification-config-status'
            data-testid='gamification-config-status'
            value={config.status}
            options={GAMIFICATION_CONFIG_STATUS_OPTIONS}
            onChange={onStatus}
          />
        </Field>
        <Field label='Owner' htmlFor='gamification-config-owner' error={errors.owner} slug='gamification-config-owner'>
          <Input
            id='gamification-config-owner'
            data-testid='gamification-config-owner'
            value={config.owner}
            error={errors.owner}
            onChange={onText('owner')}
          />
        </Field>
        <Field label='Output' htmlFor='gamification-config-output' slug='gamification-config-output'>
          <Input
            id='gamification-config-output'
            data-testid='gamification-config-output'
            value={config.rewardOrOutput}
            onChange={onText('rewardOrOutput')}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Achievement-specific fields for the shared gamification config editor. */
export const AchievementSection: FC<SectionProps> = ({ config, onChange }) => {
  const rewardCodeOptions = rewardCodeOptionsFor(config.rewardType)
  const onFamily = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextFamily = event.target.value
    if (isAchievementFamily(nextFamily)) onChange({ achievementFamily: nextFamily })
  }
  const onTone = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextTone = event.target.value
    if (isAchievementTone(nextTone)) onChange({ achievementTone: nextTone })
  }
  const onVisualStyle = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextVisualStyle = event.target.value
    if (isAchievementVisualStyle(nextVisualStyle)) onChange({ achievementVisualStyle: nextVisualStyle })
  }
  const onProgressKind = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextProgressKind = event.target.value
    if (isAchievementProgressKind(nextProgressKind)) onChange({ progressKind: nextProgressKind })
  }
  const onRuleKey = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextRuleKey = event.target.value
    if (isAchievementRuleKey(nextRuleKey)) onChange({ ruleKey: nextRuleKey })
  }
  const onRewardType = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextRewardType = event.target.value
    if (isAchievementRewardType(nextRewardType)) onChange({ rewardType: nextRewardType })
  }
  const onRewardCode = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    onChange({ rewardCode: event.target.value })
  }
  const onTierSummary = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    onChange({ tierSummary: event.target.value })
  }
  const onTarget = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange({ target: parseAchievementTarget(event.target.value) })
  }
  return (
    <EditorSection
      title='Achievement setup'
      subtitle='Serializable rule metadata that the runtime evaluator consumes for this brand instance.'
      data-testid='gamification-config-achievement'
    >
      <FieldGrid data-testid='gamification-config-achievement-grid'>
        <Field label='Family' htmlFor='gamification-config-achievement-family' slug='achievement-family'>
          <Select
            id='gamification-config-achievement-family'
            data-testid='gamification-config-achievement-family'
            value={config.achievementFamily ?? 'identity'}
            options={ACHIEVEMENT_FAMILY_OPTIONS}
            onChange={onFamily}
          />
        </Field>
        <Field label='Tone' htmlFor='gamification-config-achievement-tone' slug='achievement-tone'>
          <Select
            id='gamification-config-achievement-tone'
            data-testid='gamification-config-achievement-tone'
            value={config.achievementTone ?? 'primary'}
            options={ACHIEVEMENT_TONE_OPTIONS}
            onChange={onTone}
          />
        </Field>
        <Field label='Visual style' htmlFor='gamification-config-achievement-visual-style' slug='achievement-visual'>
          <Select
            id='gamification-config-achievement-visual-style'
            data-testid='gamification-config-achievement-visual-style'
            value={config.achievementVisualStyle ?? 'emblem'}
            options={ACHIEVEMENT_VISUAL_STYLE_OPTIONS}
            onChange={onVisualStyle}
          />
        </Field>
        <Field label='Progress' htmlFor='gamification-config-progress-kind' slug='achievement-progress-kind'>
          <Select
            id='gamification-config-progress-kind'
            data-testid='gamification-config-progress-kind'
            value={config.progressKind ?? 'count'}
            options={PROGRESS_KIND_OPTIONS}
            onChange={onProgressKind}
          />
        </Field>
        <Field label='Target' htmlFor='gamification-config-target' slug='achievement-target'>
          <Input
            id='gamification-config-target'
            data-testid='gamification-config-target'
            type='number'
            inputMode='decimal'
            min={0}
            step='any'
            value={String(config.target ?? '')}
            onChange={onTarget}
          />
        </Field>
        <Field label='Rule key' htmlFor='gamification-config-rule-key' slug='achievement-rule-key'>
          <Select
            id='gamification-config-rule-key'
            data-testid='gamification-config-rule-key'
            value={config.ruleKey ?? 'nickname_set'}
            options={ACHIEVEMENT_RULE_OPTIONS}
            onChange={onRuleKey}
          />
        </Field>
        <Field label='Reward type' htmlFor='gamification-config-reward-type' slug='achievement-reward-type'>
          <Select
            id='gamification-config-reward-type'
            data-testid='gamification-config-reward-type'
            value={config.rewardType ?? 'profile_badge'}
            options={REWARD_TYPE_OPTIONS}
            onChange={onRewardType}
          />
        </Field>
        <Field label='Reward code' htmlFor='gamification-config-reward-code' slug='achievement-reward-code'>
          {rewardCodeOptions.length > 0 ? (
            <Select
              id='gamification-config-reward-code'
              data-testid='gamification-config-reward-code'
              value={config.rewardCode ?? ''}
              options={rewardCodeOptions}
              onChange={onRewardCode}
            />
          ) : (
            <Input
              id='gamification-config-reward-code'
              data-testid='gamification-config-reward-code'
              value={config.rewardCode ?? ''}
              onChange={onRewardCode}
            />
          )}
        </Field>
        <Field label='Tiers' htmlFor='gamification-config-tier-summary' slug='achievement-tier-summary'>
          <Textarea
            id='gamification-config-tier-summary'
            data-testid='gamification-config-tier-summary'
            rows={3}
            value={config.tierSummary ?? ''}
            onChange={onTierSummary}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Rule and trigger fields for one gamification config. */
export const RulesSection: FC<SectionProps> = ({ config, onChange }) => {
  const copy = rulesSectionCopyFor(config.system)
  const onText = (field: RuleTextField) => (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ [field]: event.target.value })
  }
  return (
    <EditorSection title='Rules' subtitle={copy.subtitle} data-testid='gamification-config-rules'>
      <FieldGrid data-testid='gamification-config-rules-grid'>
        <Field label={copy.triggerLabel} htmlFor='gamification-config-trigger' slug='gamification-config-trigger'>
          <Textarea
            id='gamification-config-trigger'
            data-testid='gamification-config-trigger'
            rows={3}
            value={config.triggerSource}
            onChange={onText('triggerSource')}
          />
        </Field>
        <Field label={copy.ruleLabel} htmlFor='gamification-config-rule' slug='gamification-config-rule'>
          <Textarea
            id='gamification-config-rule'
            data-testid='gamification-config-rule'
            rows={3}
            value={config.rule}
            onChange={onText('rule')}
          />
        </Field>
        <Field
          label={copy.descriptionLabel}
          htmlFor='gamification-config-description'
          slug='gamification-config-description'
        >
          <Textarea
            id='gamification-config-description'
            data-testid='gamification-config-description'
            rows={4}
            value={config.description}
            onChange={onText('description')}
          />
        </Field>
        <Field label='Code' htmlFor='gamification-config-code' slug='gamification-config-code'>
          <Input
            id='gamification-config-code'
            data-testid='gamification-config-code'
            value={config.code}
            mono
            onChange={(event) => {
              onChange({ code: event.target.value, id: event.target.value })
            }}
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}
