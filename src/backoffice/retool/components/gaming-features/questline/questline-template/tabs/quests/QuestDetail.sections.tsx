import {
  Banner,
  CounterHint,
  Field,
  FieldGrid,
  ImageUrlSlot,
  Input,
  Select,
  Textarea,
} from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { RewardPicker, type Reward, type RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { isOneOf, readNullableString } from '@/backoffice/retool/shared/retool'
import type { FC } from 'react'
import { ActionTargetList } from './ActionTargetList'
import { QuestEventFields } from './QuestEventFields'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import {
  PROGRESS_EVENT_VALUES,
  type ActionTarget,
  type ActionTargetType,
  type ProgressEvent,
  type Quest,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { QuestErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

const QUEST_NAME_MAX = 128
const QUEST_DESC_MAX = 512

const PROGRESS_EVENT_LABELS: Record<ProgressEvent, string> = {
  PLAY: 'Play (game round)',
  WAGER: 'Wager amount',
  WIN: 'Win amount',
  EARN_LOYALTY_XP: 'Earn loyalty XP',
  PURCHASE: 'Purchase',
  PURCHASE_OFFER: 'Purchase a specific offer',
  PASS_KYC: 'Pass KYC',
  DAILY_ACTIVITY_STREAK: 'Daily activity streak',
  OPT_INTO_SC_JACKPOT: 'Opt into SC jackpot',
  CONTEST_PARTICIPATION: 'Contest participation',
  CONTEST_PRIZE_WON: 'Contest prize won',
  CONTEST_RANK: 'Contest rank',
  SUBSCRIBE_TO_NEWSLETTER: 'Subscribe to newsletter',
  CREDIT_PACK_PURCHASE_SUM: 'Credit pack purchase sum',
  CREDIT_PACK_PURCHASE_COUNT: 'Credit pack purchase count',
  PURCHASE_COUNT: 'Purchase count',
}

const EVENT_OPTIONS = PROGRESS_EVENT_VALUES.map((value) => ({
  value,
  label: PROGRESS_EVENT_LABELS[value],
}))

/** Top card for quest identity + per-event progress fields. */
export const QuestDetailsCard: FC<{
  quest: Quest
  errors: QuestErrors
  catalogs: QuestlineRetoolInputs['catalogs']
  slug: string
  onPatch: (patch: Partial<Quest>) => void
}> = ({ quest, errors, catalogs, slug, onPatch }) => (
  <EditorSection
    title='Quest details'
    subtitle='Identifier, player-facing copy, and the progress event that drives completion.'
    data-testid={`${slug}-card`}
  >
    <QuestIdentityRow quest={quest} errors={errors} slug={slug} onPatch={onPatch} />
    <QuestDescriptionField quest={quest} errors={errors} slug={slug} onPatch={onPatch} />
    <QuestEventFields
      quest={quest}
      errors={errors}
      onChange={onPatch}
      slug={slug}
      xpVariantPicker={catalogs.xpVariantPicker}
      offerPicker={catalogs.offerPicker}
      gamePicker={catalogs.gamePicker}
      questSuppliers={catalogs.questSuppliers.data}
      gameTypes={catalogs.gameTypes.data.map((gameType) => gameType.code)}
      onEnsureQuestSuppliers={catalogs.questSuppliers.ensure}
      onEnsureGameTypes={catalogs.gameTypes.ensure}
    />
  </EditorSection>
)

interface SubRowProps {
  quest: Quest
  errors: QuestErrors
  slug: string
  onPatch: (patch: Partial<Quest>) => void
}

const questTranslationPrefix = (quest: Quest): string =>
  `quest[${quest.translationKey ?? String(quest.id ?? quest.ranking)}]`

const QuestIdentityRow: FC<SubRowProps> = (props) => (
  <FieldGrid>
    <QuestNameField {...props} />
    <QuestDisplayNameField {...props} />
    <QuestEventSelector {...props} />
    <QuestActionUrlField {...props} />
    <QuestRewardIconField {...props} />
  </FieldGrid>
)

const QuestNameField: FC<SubRowProps> = ({ quest, errors, slug, onPatch }) => (
  <Field
    label='Internal name'
    error={errors.name}
    slug={`${slug}-name`}
    hint={
      <CounterHint
        length={quest.name.length}
        max={QUEST_NAME_MAX}
        helper='Admin-only identifier.'
        data-testid={`${slug}-name-counter`}
      />
    }
  >
    <Input
      data-testid={`${slug}-name`}
      value={quest.name}
      placeholder='e.g. Day_1_login'
      error={errors.name}
      maxLength={QUEST_NAME_MAX + 20}
      onChange={(event) => onPatch({ name: event.target.value })}
    />
  </Field>
)

const QuestDisplayNameField: FC<SubRowProps> = ({ quest, errors, slug, onPatch }) => (
  <Field
    label='Display name'
    error={errors.displayName}
    slug={`${slug}-display-name`}
    translation={{
      translationKey: `${questTranslationPrefix(quest)}.displayName`,
      sourceValue: quest.displayName,
    }}
    hint={
      <CounterHint
        length={quest.displayName.length}
        max={QUEST_NAME_MAX}
        helper='Shown on the quest card.'
        data-testid={`${slug}-display-name-counter`}
      />
    }
  >
    <Input
      data-testid={`${slug}-display-name`}
      value={quest.displayName}
      placeholder='Shown on the card'
      error={errors.displayName}
      maxLength={QUEST_NAME_MAX + 20}
      onChange={(event) => onPatch({ displayName: event.target.value })}
    />
  </Field>
)

const QuestEventSelector: FC<SubRowProps> = ({ quest, slug, onPatch }) => (
  <Field label='Progress event' slug={`${slug}-event`} hint='Decides which per-event fields render below.'>
    <Select
      data-testid={`${slug}-event`}
      value={quest.progressEvent}
      options={EVENT_OPTIONS}
      onChange={(event) => {
        const nextProgressEvent = event.target.value
        if (isOneOf(nextProgressEvent, PROGRESS_EVENT_VALUES)) onPatch({ progressEvent: nextProgressEvent })
      }}
    />
  </Field>
)

const QuestActionUrlField: FC<SubRowProps> = ({ quest, errors, slug, onPatch }) => (
  <Field
    label='Action URL'
    error={errors.actionUrl}
    slug={`${slug}-action-url`}
    translation={{
      translationKey: `${questTranslationPrefix(quest)}.actionUrl`,
      sourceValue: quest.actionUrl ?? '',
      isUrl: true,
    }}
    hint='Opens when the player taps the CTA.'
  >
    <Input
      data-testid={`${slug}-action-url`}
      value={quest.actionUrl ?? ''}
      placeholder='https://...'
      error={errors.actionUrl}
      onChange={(event) =>
        onPatch({
          actionUrl: event.target.value.length === 0 ? null : event.target.value,
        })
      }
    />
  </Field>
)

const QuestRewardIconField: FC<SubRowProps> = ({ quest, errors, slug, onPatch }) => (
  <ImageUrlSlot
    label='Reward icon'
    description='Shown next to the earned reward.'
    error={errors.rewardIconUrl}
    value={quest.rewardIconUrl}
    translation={{
      translationKey: `${questTranslationPrefix(quest)}.rewardIconUrl`,
      sourceValue: quest.rewardIconUrl ?? '',
      isUrl: true,
    }}
    onChange={(value) => onPatch({ rewardIconUrl: readNullableString(value) })}
    data-testid={`${slug}-reward-icon-url`}
  />
)

const QuestDescriptionField: FC<SubRowProps> = ({ quest, errors, slug, onPatch }) => (
  <Field
    label='Description'
    error={errors.displayDescription}
    slug={`${slug}-description`}
    translation={{
      translationKey: `${questTranslationPrefix(quest)}.displayDescription`,
      sourceValue: quest.displayDescription ?? '',
      isMultiline: true,
    }}
    hint={
      <CounterHint
        length={quest.displayDescription?.length ?? 0}
        max={QUEST_DESC_MAX}
        helper='Optional — shown under the display name.'
        data-testid={`${slug}-description-counter`}
      />
    }
  >
    <Textarea
      data-testid={`${slug}-description`}
      rows={2}
      value={quest.displayDescription ?? ''}
      maxLength={QUEST_DESC_MAX + 64}
      onChange={(event) =>
        onPatch({
          displayDescription: event.target.value.length === 0 ? null : event.target.value,
        })
      }
    />
  </Field>
)

/** Quest-rewards card with orphan-codes banner and the shared RewardPicker. */
export const QuestRewardsCard: FC<{
  quest: Quest
  errors: QuestErrors
  slug: string
  pickerConfig: RewardPickerConfig
  onDraftRewardsChange: (rewards: Reward[]) => void
}> = ({ quest, errors, slug, pickerConfig, onDraftRewardsChange }) => {
  const total = quest.rewardCodes.length + quest.draftRewards.length
  return (
    <EditorSection
      title={`Rewards (${String(total)})`}
      subtitle='Rewards granted when this quest completes.'
      data-testid={`${slug}-rewards`}
    >
      {quest.rewardCodes.length > 0 && (
        <Banner data-testid={`${slug}-orphan-rewards`}>
          {String(quest.rewardCodes.length)} reward
          {quest.rewardCodes.length === 1 ? '' : 's'} referenced by code only (detail lookup did not return a matching
          row). Saving preserves the reference; remove below to unlink.
        </Banner>
      )}
      {errors.rewards !== undefined && <Banner data-testid={`${slug}-rewards-banner`}>{errors.rewards}</Banner>}
      <RewardPicker
        value={quest.draftRewards}
        onChange={onDraftRewardsChange}
        config={pickerConfig}
        data-testid={`${slug}-reward-picker`}
      />
    </EditorSection>
  )
}

/** Action-targets card hosting the per-quest `ActionTargetList` editor. */
export const QuestActionTargetsCard: FC<{
  quest: Quest
  errors: QuestErrors
  slug: string
  catalogs: QuestlineRetoolInputs['catalogs']
  onAdd: (type: ActionTargetType) => void
  onRemove: (index: number) => void
  onChange: (index: number, next: ActionTarget) => void
}> = ({ quest, errors, slug, catalogs, onAdd, onRemove, onChange }) => (
  <EditorSection
    title='Action targets'
    subtitle='Deep-link destinations when the user taps the quest CTA. Optional — only used when Action URL is empty.'
    data-testid={`${slug}-action-targets`}
  >
    {errors.actionTargets !== undefined && (
      <Banner data-testid={`${slug}-action-targets-banner`}>{errors.actionTargets}</Banner>
    )}
    <ActionTargetList
      targets={quest.actionTargets}
      errorsByIndex={errors.actionTargetsPerIndex}
      onAdd={onAdd}
      onRemove={onRemove}
      onChange={onChange}
      questId={slug}
      catalogs={catalogs}
    />
  </EditorSection>
)
