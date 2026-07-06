import {
  Checkbox,
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  Select,
  Stack,
  TagEditor,
  Textarea,
} from '@/backoffice/retool/shared/ui'
import { XpVariantIdPicker, type XpVariantIdPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import type { FC } from 'react'
import type {
  LoyaltyLevelType,
  LoyaltySystem,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { SystemErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import {
  buildLevelTypeOptions,
  dedupeLoyaltyTags,
  emptyToNull,
  normalizeLoyaltyTag,
  parseXpVariantId,
} from './GeneralTab.model'

/** Props for the identity field group on the General tab. */
export interface IdentityFieldsProps {
  system: LoyaltySystem
  errors: SystemErrors
  xpVariants: XpVariantIdPickerBridge
  timeBoxedEnabled: boolean
  onChange: (patch: Partial<LoyaltySystem>) => void
  onTypeChange: (next: LoyaltyLevelType) => void
}

/** Top section of the General tab: name, level type, XP variant, etc. */
export const IdentityFields: FC<IdentityFieldsProps> = ({
  system,
  errors,
  xpVariants,
  timeBoxedEnabled,
  onChange,
  onTypeChange,
}) => {
  // Prod convention: locked systems cannot change type or XP variant.
  const fieldLocked = system.locked
  const levelTypeOptions = buildLevelTypeOptions(timeBoxedEnabled)
  const levelTypeValues = levelTypeOptions.map((option) => option.value)
  return (
    <>
      <FieldGrid>
        <Field label='Program Name' error={errors.name} slug='name'>
          <Input
            data-testid='loyalty-name'
            value={system.name}
            placeholder='Enter Program name'
            error={errors.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        </Field>
        <Field
          label='Level Type'
          error={errors.type}
          slug='type'
          hint={fieldLocked ? 'Locked — has existing instances.' : undefined}
        >
          <Select
            data-testid='loyalty-type'
            options={levelTypeOptions}
            value={system.type}
            disabled={fieldLocked}
            onChange={(event) => {
              const nextLevelType = event.target.value
              if (isOneOf(nextLevelType, levelTypeValues)) onTypeChange(nextLevelType)
            }}
          />
        </Field>
        <Field
          label='XP Variant to Count Up'
          error={errors.xpVariantId}
          slug='xp-variant'
          hint={xpVariants.isLoading ? 'Loading catalog…' : undefined}
        >
          <XpVariantIdPicker
            data-testid='loyalty-xp-variant'
            bridge={xpVariants}
            placeholder='Select an option'
            value={system.xpVariantId > 0 ? String(system.xpVariantId) : null}
            disabled={fieldLocked}
            error={errors.xpVariantId}
            onChange={(id) => onChange({ xpVariantId: parseXpVariantId(id) })}
          />
        </Field>
        <DetailsUrlField system={system} errors={errors} onChange={onChange} />
        {system.type !== 'time_boxed' && <PopupReminderField system={system} errors={errors} onChange={onChange} />}
      </FieldGrid>
      {system.type === 'time_boxed' && <IconFields system={system} errors={errors} onChange={onChange} />}
    </>
  )
}

interface InnerProps {
  system: LoyaltySystem
  errors: SystemErrors
  onChange: (patch: Partial<LoyaltySystem>) => void
}

const DetailsUrlField: FC<InnerProps> = ({ system, errors, onChange }) => (
  <Field
    label='URL for more Details'
    slug='details-url'
    error={errors.detailsUrl}
    translation={{
      translationKey: 'system.detailsUrl',
      sourceValue: system.detailsUrl ?? '',
      isUrl: true,
    }}
  >
    <Input
      type='url'
      data-testid='loyalty-details-url'
      value={system.detailsUrl ?? ''}
      placeholder='Enter URL'
      error={errors.detailsUrl}
      onChange={(event) => onChange({ detailsUrl: emptyToNull(event.target.value) })}
    />
  </Field>
)

const IconFields: FC<InnerProps> = ({ system, errors, onChange }) => (
  <ImageUrlGrid
    heading='System icon URLs'
    description='Time-boxed small and large program icons.'
    data-testid='loyalty-system-icons'
  >
    <ImageUrlSlot
      label='Small Icon URL'
      value={system.iconUrlSm}
      placeholder='https://'
      error={errors.iconUrlSm}
      translation={{
        translationKey: 'system.iconUrlSm',
        sourceValue: system.iconUrlSm ?? '',
        isUrl: true,
      }}
      onChange={(next) => onChange({ iconUrlSm: emptyToNull(next) })}
      data-testid='loyalty-icon-sm'
    />
    <ImageUrlSlot
      label='Large Icon URL'
      value={system.iconUrlLg}
      placeholder='https://'
      error={errors.iconUrlLg}
      translation={{
        translationKey: 'system.iconUrlLg',
        sourceValue: system.iconUrlLg ?? '',
        isUrl: true,
      }}
      onChange={(next) => onChange({ iconUrlLg: emptyToNull(next) })}
      data-testid='loyalty-icon-lg'
    />
  </ImageUrlGrid>
)

const PopupReminderField: FC<InnerProps> = ({ system, errors, onChange }) => (
  <Field label='Progress Popup Frequency (days)' error={errors.popupReminderIntervalDays} slug='popup-days'>
    <Input
      type='number'
      data-testid='loyalty-popup-days'
      value={system.popupReminderIntervalDays === null ? '' : String(system.popupReminderIntervalDays)}
      error={errors.popupReminderIntervalDays}
      placeholder='1'
      onChange={(event) =>
        onChange({
          popupReminderIntervalDays: event.target.value.length > 0 ? Number(event.target.value) : null,
        })
      }
    />
  </Field>
)

/** Props for the row of general boolean flags. */
export interface GeneralFlagsProps {
  system: LoyaltySystem
  locked: boolean
  onChange: (patch: Partial<LoyaltySystem>) => void
}

/** Active / Test-only / Give-XP-goals checkbox row. */
export const GeneralFlags: FC<GeneralFlagsProps> = ({ system, locked, onChange }) => (
  <Stack direction='row' gap='lg'>
    <Checkbox
      data-testid='loyalty-active'
      label='Active'
      checked={system.active}
      onChange={(event) => onChange({ active: event.target.checked })}
    />
    <Checkbox
      data-testid='loyalty-test-only'
      label='Test (only internal users can see)'
      checked={system.testOnly}
      onChange={(event) => onChange({ testOnly: event.target.checked })}
    />
    {system.type !== 'time_boxed' && (
      <Checkbox
        data-testid='loyalty-give-xp-goals'
        label='Give user XP goals'
        checked={system.giveXpGoals}
        disabled={locked}
        onChange={(event) => onChange({ giveXpGoals: event.target.checked })}
      />
    )}
  </Stack>
)

/** Props for the description textarea field. */
export interface DescriptionFieldProps {
  system: LoyaltySystem
  onChange: (patch: Partial<LoyaltySystem>) => void
}

/** Multi-line description textarea field. */
export const DescriptionField: FC<DescriptionFieldProps> = ({ system, onChange }) => (
  <Field
    label='Description'
    slug='description'
    translation={{
      translationKey: 'system.description',
      sourceValue: system.description ?? '',
      isMultiline: true,
    }}
  >
    <Textarea
      data-testid='loyalty-description'
      value={system.description ?? ''}
      placeholder='Enter description'
      maxLength={2048}
      onChange={(event) => onChange({ description: emptyToNull(event.target.value) })}
    />
  </Field>
)

/** Props for the tags multi-select field on the General tab. */
export interface TagsEditorFieldProps {
  system: LoyaltySystem
  tagsDictionary: readonly { name: string }[]
  onChange: (patch: Partial<LoyaltySystem>) => void
}

/** Tags editor with dictionary suggestions and slug normalization. */
export const TagsEditorField: FC<TagsEditorFieldProps> = ({ system, tagsDictionary, onChange }) => (
  <Field
    label='Tags'
    hint='Tags can contain letters (a-z), numbers (0-9), underscores (_), and hyphens (-).'
    slug='tags'
  >
    <TagEditor
      data-testid='loyalty-tags'
      value={system.tags}
      suggestions={tagsDictionary.map((tag) => tag.name)}
      placeholder='Type or paste tags…'
      normalize={normalizeLoyaltyTag}
      onChange={(tags) => onChange({ tags: dedupeLoyaltyTags(tags) })}
    />
  </Field>
)

/** Props for XP first-goal / increment fields shown when `giveXpGoals` is on. */
export interface XpGoalFieldsProps {
  system: LoyaltySystem
  errors: SystemErrors
  onChange: (patch: Partial<LoyaltySystem>) => void
}

/** XP first-goal / increment fields shown when `giveXpGoals` is on. */
export const XpGoalFields: FC<XpGoalFieldsProps> = ({ system, errors, onChange }) => (
  <FieldGrid>
    <Field label='XP first goal' error={errors.xpFirstGoal} slug='xp-first-goal'>
      <Input
        type='number'
        data-testid='loyalty-xp-first-goal'
        value={system.xpFirstGoal === null ? '' : String(system.xpFirstGoal)}
        error={errors.xpFirstGoal}
        disabled={system.locked}
        onChange={(event) =>
          onChange({
            xpFirstGoal: event.target.value.length > 0 ? Number(event.target.value) : null,
          })
        }
      />
    </Field>
    <Field label='XP every next goal' error={errors.xpEveryNextGoal} slug='xp-every-next-goal'>
      <Input
        type='number'
        data-testid='loyalty-xp-every-next-goal'
        value={system.xpEveryNextGoal === null ? '' : String(system.xpEveryNextGoal)}
        error={errors.xpEveryNextGoal}
        disabled={system.locked}
        onChange={(event) =>
          onChange({
            xpEveryNextGoal: event.target.value.length > 0 ? Number(event.target.value) : null,
          })
        }
      />
    </Field>
  </FieldGrid>
)
