import {
  Checkbox,
  CounterHint,
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  TagEditor,
} from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC } from 'react'
import {
  emptyToNull,
  normalizeAbbreviation,
  normalizeTag,
  parseOptionalInt,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/model/helpers'
import type { XpVariantEntity } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/model/types'
import type { XpVariantErrors } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/XpVariantEditor.module.css'

/** Shared shape for every xp-variant subcard. */
export interface CardProps {
  variant: XpVariantEntity
  errors: XpVariantErrors
  onChange: (patch: Partial<XpVariantEntity>) => void
}

/** Cards that dim their controls when the variant is locked. */
export interface LockableCardProps extends CardProps {
  locked: boolean
}

/** Props for expiration + tag editing, including prod dictionary options. */
export interface ExpirationAndTagsCardProps extends LockableCardProps {
  tagsDictionary: readonly { name: string }[]
}

const NAME_MAX = 128
const NAME_COUNTER_WARN = 96
const ABBR_MAX = 32
const ABBR_COUNTER_WARN = 24
const EXPIRATION_MAX = 99999

/** Identity card — name / display name / abbreviation. */
export const IdentityCard: FC<LockableCardProps> = ({ variant, errors, onChange }) => (
  <EditorSection
    flushTop
    title='Identity'
    subtitle='How this variant is referenced by back-office queries and what users see in the UI.'
    data-testid='editor-section-identity'
  >
    <FieldGrid>
      <Field
        label='Name'
        error={errors.name}
        slug='xp-name'
        hint={
          <CounterHint
            length={variant.name.length}
            max={NAME_MAX}
            warnAt={NAME_COUNTER_WARN}
            helper='Lowercase snake_case identifier. 3–128 characters.'
            data-testid='xp-name-counter'
          />
        }
      >
        <Input
          data-testid='xp-name'
          value={variant.name}
          placeholder='e.g. loyalty_xp'
          error={errors.name}
          maxLength={NAME_MAX + 10}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </Field>
      <Field
        label='Display name'
        error={errors.displayName}
        slug='xp-display-name'
        translation={{
          translationKey: 'variant.displayName',
          sourceValue: variant.displayName,
        }}
        hint='Shown in tables and chips. Up to 32 characters.'
      >
        <Input
          data-testid='xp-display-name'
          value={variant.displayName}
          placeholder='e.g. Loyalty Points'
          error={errors.displayName}
          onChange={(e) => onChange({ displayName: e.target.value })}
        />
      </Field>
      <Field
        label='Abbreviation'
        error={errors.abbreviation}
        slug='xp-abbreviation'
        translation={{
          translationKey: 'variant.abbreviation',
          sourceValue: variant.abbreviation,
        }}
        hint={
          <CounterHint
            length={variant.abbreviation.length}
            max={ABBR_MAX}
            warnAt={ABBR_COUNTER_WARN}
            helper='Short badge label. 1–32 characters.'
            data-testid='xp-abbreviation-counter'
          />
        }
      >
        <Input
          data-testid='xp-abbreviation'
          value={variant.abbreviation}
          placeholder='e.g. LXP'
          error={errors.abbreviation}
          onChange={(e) => onChange({ abbreviation: normalizeAbbreviation(e.target.value) })}
        />
      </Field>
    </FieldGrid>
  </EditorSection>
)

/** Status card — active toggle + helper copy. */
export const StatusCard: FC<Omit<LockableCardProps, 'errors'>> = ({ variant, locked, onChange }) => (
  <EditorSection
    title='Status'
    subtitle='Control whether this variant is available to new loyalty systems.'
    data-testid='editor-section-status'
  >
    <div className={styles.toggleRow}>
      <Checkbox
        data-testid='xp-active'
        label='Active'
        checked={variant.active}
        disabled={locked}
        onChange={(e) => onChange({ active: e.target.checked })}
      />
      <span className={styles.toggleDescription}>
        Inactive variants stay in the catalog but cannot be attached to new loyalty systems. Existing systems that
        reference this variant are unaffected.
      </span>
    </div>
  </EditorSection>
)

/** Icons card — small + large icon URL fields with live preview tiles. */
export const IconsCard: FC<CardProps> = ({ variant, errors, onChange }) => (
  <EditorSection
    title='Icons'
    subtitle='Glyphs rendered next to the abbreviation in tables, badges, and offer cards.'
    data-testid='editor-section-icons'
  >
    <ImageUrlGrid heading='XP icons' data-testid='xp-icons'>
      <ImageUrlSlot
        label='Small icon URL'
        description='https:// link ending in .jpg, .jpeg, .png, .svg or .gif'
        value={variant.iconUrlSm}
        error={errors.iconUrlSm}
        translation={{
          translationKey: 'variant.iconUrlSm',
          sourceValue: variant.iconUrlSm ?? '',
          isUrl: true,
        }}
        onChange={(next) => onChange({ iconUrlSm: emptyToNull(next) })}
        data-testid='xp-icon-sm'
        thumbSizePx={36}
      />
      <ImageUrlSlot
        label='Large icon URL'
        description='https:// link ending in .jpg, .jpeg, .png, .svg or .gif'
        value={variant.iconUrlLg}
        error={errors.iconUrlLg}
        translation={{
          translationKey: 'variant.iconUrlLg',
          sourceValue: variant.iconUrlLg ?? '',
          isUrl: true,
        }}
        onChange={(next) => onChange({ iconUrlLg: emptyToNull(next) })}
        data-testid='xp-icon-lg'
        thumbSizePx={56}
      />
    </ImageUrlGrid>
  </EditorSection>
)

/** Expiration + tags card — days input + tag chips. */
export const ExpirationAndTagsCard: FC<ExpirationAndTagsCardProps> = ({
  variant,
  errors,
  locked,
  tagsDictionary,
  onChange,
}) => {
  const daysInputValue = variant.xpExpirationDays === null ? '' : String(variant.xpExpirationDays)

  return (
    <EditorSection
      title='Expiration & tags'
      subtitle='How long XP lasts and how this variant is grouped in internal search.'
      data-testid='editor-section-expiration-tags'
    >
      <FieldGrid>
        <Field
          label='XP expiration (days)'
          error={errors.xpExpirationDays}
          slug='xp-expiration-days'
          hint={helperLocked(locked, 'Whole days between 0 and 99,999. Use 0 for no expiry.')}
        >
          <div className={styles.expiryRow}>
            <Input
              data-testid='xp-expiration-days'
              type='number'
              value={daysInputValue}
              placeholder='e.g. 365'
              error={errors.xpExpirationDays}
              disabled={locked}
              min={0}
              max={EXPIRATION_MAX}
              onChange={(e) => onChange({ xpExpirationDays: parseOptionalInt(e.target.value) })}
            />
          </div>
        </Field>
        <Field
          label='Tags'
          error={errors.tags}
          slug='xp-tags'
          hint='Type a tag and press Enter. Lowercase letters, digits, underscore, hyphen.'
        >
          <TagEditor
            data-testid='xp-tags'
            value={variant.tags}
            suggestions={tagsDictionary.map((t) => t.name)}
            placeholder='Type a tag…'
            error={errors.tags}
            normalize={normalizeTag}
            onChange={(next) =>
              onChange({
                tags: Array.from(new Set(next)),
              })
            }
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Returns the locked-state hint when locked, else the free-state hint. */
function helperLocked(locked: boolean, free: string): string {
  if (locked) return 'Locked — variant has loyalty systems attached.'
  return free
}
