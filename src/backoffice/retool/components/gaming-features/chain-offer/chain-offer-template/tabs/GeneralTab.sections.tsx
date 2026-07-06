import {
  Checkbox,
  CounterHint,
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  TagEditor,
  Textarea,
} from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/ChainOfferTemplateEditor.module.css'
import type { ChainOfferTemplate } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { emptyToNull, GENERAL_COPY_LIMITS, normalizeChainOfferTag } from './GeneralTab.model'

/** Shared props for field-row subcomponents on the General tab. */
export interface GeneralPartProps {
  value: ChainOfferTemplate
  errors: ChainOfferTemplateErrors
  onChange: (patch: Partial<ChainOfferTemplate>) => void
}

/** Props for the template tag editor row. */
export interface GeneralTagsRowProps {
  value: ChainOfferTemplate
  tagSuggestions: readonly string[]
  onChange: (patch: Partial<ChainOfferTemplate>) => void
}

interface CountedInputProps {
  label: string
  testid: string
  slug: string
  translationKey?: string
  placeholder?: string
  helper: string
  value: string
  error?: string
  max: number
  multiline?: boolean
  onChange: (next: string) => void
}

const CountedInput: FC<CountedInputProps> = ({
  label,
  testid,
  slug,
  translationKey,
  placeholder,
  helper,
  value,
  error,
  max,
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
        maxLength={max + 50}
        placeholder={placeholder}
        error={error}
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

/** Internal name, display name, and short display name fields. */
export const GeneralIdentityRow: FC<GeneralPartProps> = ({ value, errors, onChange }) => (
  <FieldGrid>
    <CountedInput
      label='Internal name'
      testid='chain-name'
      slug='chain-name'
      placeholder='e.g. Welcome Chain Offer'
      helper='Used by admins in lists and dashboards. Not shown to players.'
      value={value.name}
      error={errors.name}
      max={GENERAL_COPY_LIMITS.name}
      onChange={(next) => onChange({ name: next })}
    />
    <CountedInput
      label='Display name'
      testid='chain-display-name'
      slug='chain-display-name'
      translationKey='template.displayName'
      placeholder='e.g. Welcome Bonus'
      helper='Shown to players on the map header and inbox.'
      value={value.displayName}
      error={errors.displayName}
      max={GENERAL_COPY_LIMITS.name}
      onChange={(next) => onChange({ displayName: next })}
    />
    <CountedInput
      label='Display name (short)'
      testid='chain-display-name-short'
      slug='chain-display-name-short'
      translationKey='template.displayNameShort'
      placeholder='e.g. Welcome'
      helper='Used on tight UI real-estate (tiles, notifications).'
      value={value.displayNameShort}
      error={errors.displayNameShort}
      max={GENERAL_COPY_LIMITS.shortName}
      onChange={(next) => onChange({ displayNameShort: next })}
    />
  </FieldGrid>
)

/** Template-level tags. Prod ChainOffersTemplatesContainer binds this to GetTagsDictionaryQuery. */
export const GeneralTagsRow: FC<GeneralTagsRowProps> = ({ value, tagSuggestions, onChange }) => (
  <Field label='Tags' slug='chain-tags' hint='Letters, numbers, underscore and hyphen only. Spaces become hyphens.'>
    <TagEditor
      data-testid='chain-tags'
      value={value.tags}
      suggestions={tagSuggestions}
      onChange={(tags) => onChange({ tags })}
      normalize={normalizeChainOfferTag}
      placeholder='Type a tag and press Enter…'
    />
  </Field>
)

/** Short description, tagline, and terms URL row. */
export const GeneralShortCopyRow: FC<GeneralPartProps> = ({ value, errors, onChange }) => (
  <FieldGrid>
    <CountedInput
      label='Description (short)'
      testid='chain-description-short'
      slug='chain-description-short'
      translationKey='template.displayDescriptionShort'
      helper="Used wherever the long copy won't fit."
      value={value.displayDescriptionShort}
      error={errors.displayDescriptionShort}
      max={GENERAL_COPY_LIMITS.description}
      onChange={(next) => onChange({ displayDescriptionShort: next })}
    />
    <CountedInput
      label='Tagline'
      testid='chain-tagline'
      slug='chain-tagline'
      translationKey='template.displayTagline'
      placeholder='e.g. Claim daily!'
      helper='One-line pitch. Strict 16-char limit.'
      value={value.displayTagline}
      error={errors.displayTagline}
      max={GENERAL_COPY_LIMITS.tagline}
      onChange={(next) => onChange({ displayTagline: next })}
    />
    <Field
      label='Terms URL (optional)'
      error={errors.termUrl}
      slug='chain-term-url'
      translation={{
        translationKey: 'template.termUrl',
        sourceValue: value.termUrl ?? '',
        isUrl: true,
      }}
      hint="Link to the promo's legal disclaimer shown in the chain offer card footer."
    >
      <Input
        data-testid='chain-term-url'
        value={value.termUrl ?? ''}
        placeholder='https://…'
        error={errors.termUrl}
        onChange={(event) => onChange({ termUrl: emptyToNull(event.target.value) })}
      />
    </Field>
  </FieldGrid>
)

/** Long-form description textarea row. */
export const GeneralLongDescriptionRow: FC<GeneralPartProps> = ({ value, errors, onChange }) => (
  <FieldGrid>
    <CountedInput
      label='Description'
      testid='chain-description'
      slug='chain-description'
      translationKey='template.displayDescription'
      placeholder='Progress through steps to unlock bigger rewards…'
      helper='Paragraph copy used on the landing card.'
      value={value.displayDescription}
      error={errors.displayDescription}
      max={GENERAL_COPY_LIMITS.longDescription}
      multiline
      onChange={(next) => onChange({ displayDescription: next })}
    />
  </FieldGrid>
)

/** Active and isTest checkbox row at the bottom of General. */
export const GeneralFlags: FC<Omit<GeneralPartProps, 'errors'>> = ({ value, onChange }) => (
  <div className={styles.checkboxRow}>
    <Checkbox
      data-testid='chain-is-active'
      label='Active'
      checked={value.isActive}
      onChange={(event) => onChange({ isActive: event.target.checked })}
    />
    <Checkbox
      data-testid='chain-is-test'
      label='Test template'
      checked={value.isTest}
      onChange={(event) => onChange({ isTest: event.target.checked })}
    />
  </div>
)

/** Small/large/inbox icon URL slots for the offer card. */
export const GeneralIconFields: FC<GeneralPartProps> = ({ value, errors, onChange }) => (
  <ImageUrlGrid
    heading='Icons'
    description='Required: small + large. Inbox icon falls back to small.'
    data-testid='chain-general-icons'
  >
    <ImageUrlSlot
      label='Icon — small'
      description='Compact list views, inventory.'
      required
      value={value.iconSmall}
      error={errors.iconSmall}
      translation={{
        translationKey: 'template.iconSmall',
        sourceValue: value.iconSmall,
        isUrl: true,
      }}
      onChange={(next) => onChange({ iconSmall: next })}
      data-testid='chain-icon-small'
    />
    <ImageUrlSlot
      label='Icon — large'
      description='Hero art on the chain landing card.'
      required
      value={value.iconLarge}
      error={errors.iconLarge}
      translation={{
        translationKey: 'template.iconLarge',
        sourceValue: value.iconLarge,
        isUrl: true,
      }}
      onChange={(next) => onChange({ iconLarge: next })}
      data-testid='chain-icon-large'
    />
    <ImageUrlSlot
      label='Icon — inbox'
      description='Optional. Used in the inbox list cell.'
      value={value.iconInbox}
      error={errors.iconInbox}
      translation={{
        translationKey: 'template.iconInbox',
        sourceValue: value.iconInbox ?? '',
        isUrl: true,
      }}
      onChange={(next) => onChange({ iconInbox: emptyToNull(next) })}
      data-testid='chain-icon-inbox'
    />
  </ImageUrlGrid>
)
