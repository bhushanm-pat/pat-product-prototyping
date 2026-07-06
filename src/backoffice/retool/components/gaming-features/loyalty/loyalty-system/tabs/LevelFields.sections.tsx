import { Checkbox, Field, FieldGrid, ImageUrlGrid, ImageUrlSlot, Input } from '@/backoffice/retool/shared/ui'
import type { FC, ReactNode } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/LoyaltySystemEditor.module.css'
import type { LoyaltyLevel } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { LevelFieldsProps } from './LevelFields.types'

/** Props for an in-card subsection grouping related level fields. */
interface LevelFieldSectionProps {
  title: string
  children: ReactNode
}

/** Titled subsection container used inside the level detail card. */
export const LevelFieldSection: FC<LevelFieldSectionProps> = ({ title, children }) => (
  <div className={styles.fieldGroup}>
    <h4 className={styles.fieldGroupTitle}>{title}</h4>
    {children}
  </div>
)

/** Identity field grid for one level: name, display labels, scope, sub-level state, and secondary icon. */
export const IdentityFields: FC<LevelFieldsProps> = (props) => (
  <FieldGrid>
    <NameCell {...props} />
    {props.levelType !== 'numbered' && <DisplayNameCell {...props} />}
    {props.levelType === 'named' && <DisplayShortCell {...props} />}
    <ScopeCell {...props} />
    {props.flags.subLevelsEnabled && props.levelType === 'named' && props.index !== 0 && <SubLevelCell {...props} />}
    {props.flags.subLevelsEnabled && <SecondaryIconCell {...props} />}
  </FieldGrid>
)

const levelTranslationPrefix = (level: LoyaltyLevel, index: number): string =>
  `level[${level.translationKey ?? String(level.id ?? index)}]`

const NameCell: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <Field
    label='Level name'
    error={errors.internalName}
    hint='Internal identifier — lowercase, no spaces (e.g. `tier_bronze`).'
  >
    <Input
      data-testid={`loyalty-level-internal-${String(index)}`}
      value={level.internalName}
      placeholder='e.g. tier_bronze'
      error={errors.internalName}
      onChange={(event) => onPatch({ internalName: event.target.value })}
    />
  </Field>
)

const DisplayNameCell: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <Field
    label='Display Name'
    error={errors.displayName}
    translation={{
      translationKey: `${levelTranslationPrefix(level, index)}.displayName`,
      sourceValue: level.displayName,
    }}
  >
    <Input
      data-testid={`loyalty-level-display-${String(index)}`}
      value={level.displayName}
      placeholder='e.g. Bronze'
      error={errors.displayName}
      onChange={(event) => onPatch({ displayName: event.target.value })}
    />
  </Field>
)

const DisplayShortCell: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <Field
    label='Display Short Name'
    error={errors.displayNameShort}
    translation={{
      translationKey: `${levelTranslationPrefix(level, index)}.displayNameShort`,
      sourceValue: level.displayNameShort ?? '',
    }}
    hint='≤ 5 chars — fits the tile badge on mobile.'
  >
    <Input
      data-testid={`loyalty-level-display-short-${String(index)}`}
      value={level.displayNameShort ?? ''}
      placeholder='e.g. Bz'
      error={errors.displayNameShort}
      onChange={(event) =>
        onPatch({
          displayNameShort: event.target.value.length > 0 ? event.target.value : null,
        })
      }
    />
  </Field>
)

const ScopeCell: FC<LevelFieldsProps> = ({ index, level, locked, onPatch }) => (
  <Field label='Scope' hint='Private levels only show in internal tools.'>
    <Checkbox
      data-testid={`loyalty-level-scope-${String(index)}`}
      label='Private Level'
      checked={level.scope === 'private'}
      disabled={locked}
      onChange={(event) =>
        onPatch({
          scope: event.target.checked ? 'private' : 'public',
          private: event.target.checked,
        })
      }
    />
  </Field>
)

const SubLevelCell: FC<LevelFieldsProps> = ({ index, level, onPatch }) => (
  <Field label='Sub level' hint='Sub-levels do not appear as stand-alone tiers.'>
    <Checkbox
      data-testid={`loyalty-level-sub-${String(index)}`}
      label='Is Sub Level'
      checked={level.subLevel}
      onChange={(event) => onPatch({ subLevel: event.target.checked })}
    />
  </Field>
)

const SecondaryIconCell: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <ImageUrlSlot
    label='Secondary icon URL'
    value={level.secondaryIconUrl}
    placeholder='https://…'
    error={errors.secondaryIconUrl}
    translation={{
      translationKey: `${levelTranslationPrefix(level, index)}.secondaryIconUrl`,
      sourceValue: level.secondaryIconUrl ?? '',
      isUrl: true,
    }}
    onChange={(next) => onPatch({ secondaryIconUrl: next.length > 0 ? next : null })}
    data-testid={`loyalty-level-secondary-icon-${String(index)}`}
  />
)

/** XP-required, multiplier, and reward-flag field grid for one level. */
export const XpAndFlagsFields: FC<LevelFieldsProps> = ({ index, level, locked, flags, errors, onPatch }) => (
  <FieldGrid>
    <Field label='XP Required' error={errors.xpRequired} hint='Integer. Duplicate XP values are not allowed.'>
      <Input
        type='number'
        data-testid={`loyalty-level-xp-required-${String(index)}`}
        value={String(level.xpRequired)}
        error={errors.xpRequired}
        disabled={locked}
        onChange={(event) =>
          onPatch({
            xpRequired: event.target.value.length > 0 ? Number(event.target.value) : 0,
          })
        }
      />
    </Field>
    <Field
      label='XP Multiplier'
      error={errors.xpMultiplier}
      hint='Multiplier applied to XP earned at this tier. 1 = no boost.'
    >
      <Input
        type='number'
        step='0.01'
        data-testid={`loyalty-level-xp-mult-${String(index)}`}
        value={String(level.xpMultiplier)}
        error={errors.xpMultiplier}
        disabled={locked}
        onChange={(event) =>
          onPatch({
            xpMultiplier: event.target.value.length > 0 ? Number(event.target.value) : 1,
          })
        }
      />
    </Field>
    {flags.encouragementsEnabled && (
      <Field label='Has reward'>
        <Checkbox
          data-testid={`loyalty-level-has-reward-${String(index)}`}
          label='Has reward'
          checked={level.hasReward === true}
          onChange={(event) => onPatch({ hasReward: event.target.checked })}
        />
      </Field>
    )}
  </FieldGrid>
)

/** Small/large icon URL field grid for one level. */
export const IconFields: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <ImageUrlGrid
    heading='Level icon URLs'
    description='Small and large tier icons.'
    data-testid={`loyalty-level-icons-${String(index)}`}
  >
    <ImageUrlSlot
      label='Small Icon URL'
      value={level.iconUrlSm}
      placeholder='https://…'
      error={errors.iconUrlSm}
      translation={{
        translationKey: `${levelTranslationPrefix(level, index)}.iconUrlSm`,
        sourceValue: level.iconUrlSm ?? '',
        isUrl: true,
      }}
      onChange={(next) => onPatch({ iconUrlSm: next.length > 0 ? next : null })}
      data-testid={`loyalty-level-icon-sm-${String(index)}`}
    />
    <ImageUrlSlot
      label='Large Icon URL'
      value={level.iconUrlLg}
      placeholder='https://…'
      error={errors.iconUrlLg}
      translation={{
        translationKey: `${levelTranslationPrefix(level, index)}.iconUrlLg`,
        sourceValue: level.iconUrlLg ?? '',
        isUrl: true,
      }}
      onChange={(next) => onPatch({ iconUrlLg: next.length > 0 ? next : null })}
      data-testid={`loyalty-level-icon-${String(index)}`}
    />
  </ImageUrlGrid>
)

/** Time-boxed-only level fields: retention days, advancement, and builder id. */
export const TimeBoxedFields: FC<LevelFieldsProps> = ({ index, level, locked, errors, onPatch }) => (
  <FieldGrid>
    <Field label='Time To Reach Next Level (days)' error={errors.levelRetentionDays}>
      <Input
        type='number'
        data-testid={`loyalty-level-retention-${String(index)}`}
        value={level.levelRetentionDays === null ? '' : String(level.levelRetentionDays)}
        error={errors.levelRetentionDays}
        disabled={locked}
        onChange={(event) =>
          onPatch({
            levelRetentionDays: event.target.value.length > 0 ? Number(event.target.value) : null,
          })
        }
      />
    </Field>
    <Field label='XP required to reach next level' error={errors.xpAdvancement}>
      <Input
        type='number'
        data-testid={`loyalty-level-advancement-${String(index)}`}
        value={level.xpAdvancement === null ? '' : String(level.xpAdvancement)}
        error={errors.xpAdvancement}
        disabled={locked}
        onChange={(event) =>
          onPatch({
            xpAdvancement: event.target.value.length > 0 ? Number(event.target.value) : null,
          })
        }
      />
    </Field>
    <Field label='Builder Popup ID' error={errors.frontendBuilderId}>
      <Input
        data-testid={`loyalty-level-frontend-id-${String(index)}`}
        value={level.frontendBuilderId ?? ''}
        error={errors.frontendBuilderId}
        onChange={(event) =>
          onPatch({
            frontendBuilderId: event.target.value.length > 0 ? event.target.value : null,
          })
        }
      />
    </Field>
  </FieldGrid>
)

/** Level-up title and icon URL fields. */
export const LevelUpFields: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <FieldGrid>
    <Field
      label='LevelUp Title'
      error={errors.levelUpTitle}
      translation={{
        translationKey: `${levelTranslationPrefix(level, index)}.levelUpTitle`,
        sourceValue: level.levelUpTitle ?? '',
      }}
    >
      <Input
        data-testid={`loyalty-level-up-title-${String(index)}`}
        value={level.levelUpTitle ?? ''}
        error={errors.levelUpTitle}
        placeholder='e.g. Welcome to Silver!'
        onChange={(event) =>
          onPatch({
            levelUpTitle: event.target.value.length > 0 ? event.target.value : null,
          })
        }
      />
    </Field>
    <ImageUrlSlot
      label='LevelUp Icon URL'
      value={level.levelUpIconUrl}
      error={errors.levelUpIconUrl}
      placeholder='https://…'
      translation={{
        translationKey: `${levelTranslationPrefix(level, index)}.levelUpIconUrl`,
        sourceValue: level.levelUpIconUrl ?? '',
        isUrl: true,
      }}
      onChange={(next) => onPatch({ levelUpIconUrl: next.length > 0 ? next : null })}
      data-testid={`loyalty-level-up-icon-${String(index)}`}
    />
  </FieldGrid>
)

/** Hex color picker for the level's UI text color. */
export const ColorField: FC<LevelFieldsProps> = ({ index, level, errors, onPatch }) => (
  <FieldGrid>
    <Field
      label='Level Text Color'
      error={errors.colorText}
      hint="Hex color used for this tier's text label in the UI."
    >
      <Input
        type='color'
        data-testid={`loyalty-level-color-${String(index)}`}
        value={level.colorText ?? '#000000'}
        error={errors.colorText}
        onChange={(event) =>
          onPatch({
            colorText: event.target.value.length > 0 ? event.target.value : null,
          })
        }
      />
    </Field>
  </FieldGrid>
)
