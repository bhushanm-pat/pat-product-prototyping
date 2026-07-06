import {
  Checkbox,
  CounterHint,
  Field,
  FieldGrid,
  Input,
  Select,
  TagEditor,
  Textarea,
} from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import type { FC } from 'react'
import {
  PROGRESS_DISPLAY_MODE_VALUES,
  type QuestlineTemplate,
  QUESTLINE_TYPE_VALUES,
  START_TRIGGER_VALUES,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import { stripHiddenDetailViewFields } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/helpers'
import {
  isSequentialType,
  type TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'
import {
  PROGRESS_DISPLAY_OPTIONS,
  QUESTLINE_TYPE_OPTIONS,
  START_TRIGGER_OPTIONS,
  dedupeQuestlineTags,
  emptyToNull,
  normalizeQuestlineTag,
} from './GeneralTab.model'

const NAME_MAX = 128
const SHORT_NAME_MAX = 96
const TAGLINE_MAX = 16
const LONG_DESC_MAX = 2048
const SHORT_DESC_MAX = 512

/** Shared props for questline General tab section cards. */
export interface GeneralSectionProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  tagsDictionary?: readonly { name: string }[]
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

/** Renders the identity card: name, type, start trigger, progress display. */
export const IdentityCard: FC<GeneralSectionProps> = ({ value, errors, onChange }) => (
  <EditorSection
    flushTop
    title='Identity'
    subtitle='Admin-facing name plus the top-level type that decides how the questline behaves.'
    data-testid='editor-section-general-identity'
  >
    <FieldGrid>
      <Field
        label='Internal name'
        error={errors.name}
        slug='name'
        hint={
          <CounterHint
            length={value.name.length}
            max={NAME_MAX}
            helper='Admin-only identifier. Letters, digits, space, _, -.'
            data-testid='tpl-name-counter'
          />
        }
      >
        <Input
          data-testid='tpl-name'
          value={value.name}
          placeholder='e.g. Welcome_Journey'
          error={errors.name}
          maxLength={NAME_MAX + 20}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </Field>
      <Field label='Questline type' error={errors.questlineType} slug='questline-type'>
        <Select
          data-testid='tpl-questline-type'
          value={value.questlineType}
          options={QUESTLINE_TYPE_OPTIONS}
          onChange={(event) => {
            const nextQuestlineType = event.target.value
            if (!isOneOf(nextQuestlineType, QUESTLINE_TYPE_VALUES)) return
            const next = stripHiddenDetailViewFields({
              ...value,
              questlineType: nextQuestlineType,
            })
            onChange({ questlineType: nextQuestlineType, detailView: next.detailView })
          }}
        />
      </Field>
      <Field label='Start trigger' error={errors.startTrigger} slug='start-trigger'>
        <Select
          data-testid='tpl-start-trigger'
          value={value.startTrigger}
          options={START_TRIGGER_OPTIONS}
          onChange={(event) => {
            const nextStartTrigger = event.target.value
            if (isOneOf(nextStartTrigger, START_TRIGGER_VALUES)) {
              onChange({ startTrigger: nextStartTrigger })
            }
          }}
        />
      </Field>
      <Field label='Progress display' error={errors.progressDisplayMode} slug='progress-display-mode'>
        <Select
          data-testid='tpl-progress-display'
          value={value.progressDisplayMode}
          options={PROGRESS_DISPLAY_OPTIONS}
          onChange={(event) => {
            const nextProgressDisplayMode = event.target.value
            if (isOneOf(nextProgressDisplayMode, PROGRESS_DISPLAY_MODE_VALUES)) {
              onChange({ progressDisplayMode: nextProgressDisplayMode })
            }
          }}
        />
      </Field>
    </FieldGrid>
  </EditorSection>
)

/** Renders the player-facing copy card (display name, tagline, descriptions). */
export const CopyCard: FC<GeneralSectionProps> = ({ value, errors, onChange }) => (
  <EditorSection
    title='Player-facing copy'
    subtitle='What the player sees on the list, tiles, and detail view.'
    data-testid='editor-section-general-copy'
  >
    <FieldGrid>
      <CopyField
        label='Display name'
        testid='tpl-display-name'
        slug='display-name'
        translationKey='questline.displayName'
        placeholder='Welcome Journey'
        helper='Shown as the main title on the list and detail view.'
        value={value.displayName}
        max={NAME_MAX}
        error={errors.displayName}
        onChange={(next) => onChange({ displayName: next })}
      />
      <CopyField
        label='Display name (short)'
        testid='tpl-display-name-short'
        slug='display-name-short'
        translationKey='questline.displayNameShort'
        placeholder='Welcome'
        helper='Shown in small tiles and notifications.'
        value={value.displayNameShort}
        max={SHORT_NAME_MAX}
        error={errors.displayNameShort}
        onChange={(next) => onChange({ displayNameShort: next })}
      />
      <CopyField
        label='Tagline'
        testid='tpl-display-tagline'
        slug='display-tagline'
        translationKey='questline.displayTagline'
        placeholder='e.g. Daily Mission'
        helper='One-line pitch. Hard 16-char limit.'
        value={value.displayTagline ?? ''}
        max={TAGLINE_MAX}
        error={errors.displayTagline}
        onChange={(next) => onChange({ displayTagline: emptyToNull(next) })}
      />
    </FieldGrid>
    <CopyField
      label='Description'
      testid='tpl-display-description'
      slug='display-description'
      translationKey='questline.displayDescription'
      placeholder='Long-form description shown on the detail view'
      helper='Paragraph copy used on the detail view.'
      value={value.displayDescription ?? ''}
      max={LONG_DESC_MAX}
      error={errors.displayDescription}
      multiline
      onChange={(next) => onChange({ displayDescription: emptyToNull(next) })}
    />
    <CopyField
      label='Description (short)'
      testid='tpl-display-description-short'
      slug='display-description-short'
      translationKey='questline.displayDescriptionShort'
      placeholder='Optional — used in compact layouts'
      helper="Used where the long copy won't fit."
      value={value.displayDescriptionShort ?? ''}
      max={SHORT_DESC_MAX}
      error={errors.displayDescriptionShort}
      onChange={(next) => onChange({ displayDescriptionShort: emptyToNull(next) })}
    />
  </EditorSection>
)

interface CopyFieldProps {
  label: string
  testid: string
  slug: string
  translationKey?: string
  placeholder?: string
  helper: string
  value: string
  max: number
  error?: string
  multiline?: boolean
  onChange: (next: string) => void
}

const CopyField: FC<CopyFieldProps> = ({
  label,
  testid,
  slug,
  translationKey,
  placeholder,
  helper,
  value,
  max,
  error,
  multiline,
  onChange,
}) => (
  <Field
    label={label}
    error={error}
    slug={slug}
    translation={
      translationKey === undefined
        ? undefined
        : {
            translationKey,
            sourceValue: value,
            isMultiline: multiline,
          }
    }
    hint={<CounterHint length={value.length} max={max} helper={helper} data-testid={`${testid}-counter`} />}
  >
    {multiline === true ? (
      <Textarea
        data-testid={testid}
        value={value}
        rows={3}
        placeholder={placeholder}
        error={error}
        maxLength={max + 64}
        onChange={(event) => onChange(event.target.value)}
      />
    ) : (
      <Input
        data-testid={testid}
        value={value}
        placeholder={placeholder}
        error={error}
        maxLength={max + 20}
        onChange={(event) => onChange(event.target.value)}
      />
    )}
  </Field>
)

/** Renders the flags & opt-in card (active, test, opt-in, unlock count, terms). */
export const FlagsCard: FC<GeneralSectionProps> = ({ value, errors, tagsDictionary = [], onChange }) => {
  const sequential = isSequentialType(value.questlineType)
  return (
    <EditorSection
      title='Flags & opt-in'
      subtitle='Per-campaign flags and optional quest-unlock window.'
      data-testid='editor-section-general-flags'
    >
      <FlagsRow value={value} sequential={sequential} onChange={onChange} error={errors.optInRequired} />
      <UnlockAndTermsRow value={value} errors={errors} sequential={sequential} onChange={onChange} />
      <TagsEditorField value={value} tagsDictionary={tagsDictionary} onChange={onChange} />
    </EditorSection>
  )
}

interface FlagsRowProps {
  value: QuestlineTemplate
  sequential: boolean
  error: string | undefined
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

const FlagsRow: FC<FlagsRowProps> = ({ value, sequential, error, onChange }) => (
  <>
    <div className={styles.flagsRow}>
      <Checkbox
        data-testid='tpl-active'
        label='Active'
        checked={value.active}
        onChange={(event) => onChange({ active: event.target.checked })}
      />
      <Checkbox
        data-testid='tpl-test'
        label='Test mode'
        checked={value.test}
        onChange={(event) => onChange({ test: event.target.checked })}
      />
      <Checkbox
        data-testid='tpl-opt-in-required'
        label='Opt-in required'
        checked={value.optInRequired}
        disabled={sequential}
        onChange={(event) => onChange({ optInRequired: event.target.checked })}
      />
    </div>
    {error !== undefined && (
      <div className={styles.hint} data-testid='tpl-opt-in-required-error'>
        {error}
      </div>
    )}
  </>
)

interface UnlockAndTermsRowProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  sequential: boolean
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

const UnlockAndTermsRow: FC<UnlockAndTermsRowProps> = ({ value, errors, sequential, onChange }) => (
  <FieldGrid>
    <Field
      label={sequential ? 'Initially unlocked count (required)' : 'Initially unlocked count'}
      error={errors.initialUnlockedCount}
      slug='initial-unlocked-count'
      hint={
        sequential
          ? 'How many quests unlock immediately — the rest unlock as earlier quests complete.'
          : 'Only used by sequential questline types.'
      }
    >
      <Input
        data-testid='tpl-initial-unlocked'
        type='number'
        min={1}
        value={value.initialUnlockedCount === null ? '' : String(value.initialUnlockedCount)}
        placeholder={sequential ? 'Required — ≥ 1' : 'Sequential types only'}
        onChange={(event) =>
          onChange({
            initialUnlockedCount: event.target.value.length === 0 ? null : Number(event.target.value),
          })
        }
      />
    </Field>
    <Field
      label='Terms URL'
      error={errors.termUrl}
      slug='term-url'
      translation={{
        translationKey: 'questline.termUrl',
        sourceValue: value.termUrl ?? '',
        isUrl: true,
      }}
      hint='Optional legal-terms link. Must start with https://'
    >
      <Input
        data-testid='tpl-term-url'
        value={value.termUrl ?? ''}
        placeholder='https://...'
        error={errors.termUrl}
        onChange={(event) => onChange({ termUrl: emptyToNull(event.target.value) })}
      />
    </Field>
  </FieldGrid>
)

interface TagsEditorFieldProps {
  value: QuestlineTemplate
  tagsDictionary: readonly { name: string }[]
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

const TagsEditorField: FC<TagsEditorFieldProps> = ({ value, tagsDictionary, onChange }) => (
  <Field
    label='Tags'
    slug='tags'
    hint='Tags can contain letters (a-z), numbers (0-9), underscores (_), and hyphens (-).'
  >
    <TagEditor
      data-testid='tpl-tags'
      value={value.tags}
      suggestions={tagsDictionary.map((tag) => tag.name)}
      placeholder='Type or paste tags...'
      normalize={normalizeQuestlineTag}
      onChange={(tags) => onChange({ tags: dedupeQuestlineTags(tags) })}
    />
  </Field>
)
