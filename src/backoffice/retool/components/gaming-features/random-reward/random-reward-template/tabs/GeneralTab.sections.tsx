import {
  Banner,
  Checkbox,
  CounterHint,
  EmptyState,
  Field,
  Input,
  Select,
  TagEditor,
  ToggleChipGroup,
} from '@/backoffice/retool/shared/ui'
import {
  RandomRewardPrizeTablePicker,
  type RandomRewardPrizeTablePickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-prize-table-picker'
import {
  RandomRewardThemePicker,
  type RandomRewardThemePickerBridge,
} from '@/backoffice/retool/shared/pickers/random-reward-theme-picker'
import type { FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/RandomRewardTemplateEditor.module.css'
import { togglePlacement } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/helpers'
import type {
  MiniGameTypeRow,
  PlacementTypeRow,
  RandomRewardTemplate,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'
import {
  buildMiniGameTypeOptions,
  buildPlacementChipOptions,
  dedupeTemplateTags,
  getToggledPlacementTypeId,
  normalizeTemplateTag,
  parsePositiveCatalogId,
} from './GeneralTab.model'

// Mirrors prod retool-form + engagement-crm validator length caps.
const NAME_MAX = 128
const DISPLAY_NAME_MAX = 256
const DISPLAY_NAME_SHORT_MAX = 64
const DISPLAY_TAGLINE_MAX = 16

/** Catalog contract errors surfaced from the Retool bridge. */
export interface GeneralTabCatalogErrors {
  miniGameTypes: string | null
  miniGameThemes: string | null
  prizeTables: string | null
  placementTypes: string | null
}

interface IdentityFieldsProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

interface IdentityRowSpec {
  label: string
  slug: string
  translationKey?: string
  max: number
  helper: string
  placeholder: string
  value: string
  error: string | undefined
  onChange: (next: string) => void
}

/** Renders the four identity inputs (name + display variants). */
export const IdentityFields: FC<IdentityFieldsProps> = ({ value, errors, onChange }) => {
  const rows: readonly IdentityRowSpec[] = [
    {
      label: 'Name',
      slug: 'name',
      max: NAME_MAX,
      helper: 'Internal name — used in the admin catalog and logs.',
      placeholder: 'e.g. Mystery Chest Monday',
      value: value.name,
      error: errors.name,
      onChange: (next) => onChange({ name: next }),
    },
    {
      label: 'Display name',
      slug: 'display-name',
      translationKey: 'template.displayName',
      max: DISPLAY_NAME_MAX,
      helper: 'Shown to players in the long-form chest / wheel UI.',
      placeholder: 'e.g. Monday Mystery Chest',
      value: value.displayName ?? '',
      error: errors.displayName,
      onChange: (next) => onChange({ displayName: next }),
    },
    {
      label: 'Short display name',
      slug: 'display-name-short',
      translationKey: 'template.displayNameShort',
      max: DISPLAY_NAME_SHORT_MAX,
      helper: 'Compact label for drawers and badges. Min 3 chars.',
      placeholder: 'e.g. Mystery Chest',
      value: value.displayNameShort ?? '',
      error: errors.displayNameShort,
      onChange: (next) => onChange({ displayNameShort: next }),
    },
    {
      label: 'Tagline',
      slug: 'display-tagline',
      translationKey: 'template.displayTagline',
      max: DISPLAY_TAGLINE_MAX,
      helper: 'Optional. Used as badge e.g. in notifications. Keep it punchy.',
      placeholder: 'e.g. Win big!',
      value: value.displayTagline ?? '',
      error: errors.displayTagline,
      onChange: (next) => onChange({ displayTagline: next }),
    },
  ]
  return (
    <>
      {rows.map((row) => (
        <IdentityRow key={row.slug} spec={row} />
      ))}
    </>
  )
}

const IdentityRow: FC<{ spec: IdentityRowSpec }> = ({ spec }) => (
  <Field
    label={spec.label}
    error={spec.error}
    slug={spec.slug}
    translation={
      spec.translationKey === undefined
        ? undefined
        : {
            translationKey: spec.translationKey,
            sourceValue: spec.value,
          }
    }
    hint={
      <CounterHint
        length={spec.value.length}
        max={spec.max}
        helper={spec.helper}
        data-testid={`rrt-${spec.slug}-counter`}
      />
    }
  >
    <Input
      data-testid={`rrt-${spec.slug}`}
      value={spec.value}
      placeholder={spec.placeholder}
      error={spec.error}
      maxLength={spec.max + 10}
      onChange={(event) => spec.onChange(event.target.value)}
    />
  </Field>
)

/** Tags field mirrors prod's allow-custom multiselect and normalization. */
export const TagsEditorField: FC<{
  value: readonly string[]
  suggestions: readonly string[]
  onChange: (tags: string[]) => void
}> = ({ value, suggestions, onChange }) => (
  <Field
    label='Tags'
    hint='Tags can contain letters (a-z), numbers (0-9), underscores (_), and hyphens (-).'
    slug='tags'
  >
    <TagEditor
      data-testid='rrt-tags'
      value={value}
      suggestions={suggestions}
      placeholder='Type or paste tags…'
      normalize={normalizeTemplateTag}
      onChange={(tags) => onChange(dedupeTemplateTags(tags))}
    />
  </Field>
)

/** Renders the active + test checkboxes with hint copy. */
export const FlagFields: FC<{
  value: RandomRewardTemplate
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}> = ({ value, onChange }) => (
  <div className={styles.togRow}>
    <div className={styles.togItem}>
      <Checkbox
        data-testid='rrt-active'
        label='Active'
        checked={value.active}
        onChange={(event) => onChange({ active: event.target.checked })}
      />
      <span className={styles.togSub}>
        {value.active ? 'Eligible to be issued to users.' : 'Hidden — will not be issued.'}
      </span>
    </div>
    <div className={styles.togItem}>
      <Checkbox
        data-testid='rrt-test'
        label='Test template'
        checked={value.test}
        onChange={(event) => onChange({ test: event.target.checked })}
      />
      <span className={styles.togSub}>
        {value.test ? 'Shows only to internal test accounts.' : 'Treated as production traffic.'}
      </span>
    </div>
  </div>
)

/** Renders Retool catalog contract errors above affected dropdowns. */
export const CatalogErrorBanners: FC<{ errors: GeneralTabCatalogErrors }> = ({ errors }) => (
  <>
    {errors.miniGameTypes !== null && (
      <Banner data-testid='rrt-catalog-error-mini-games'>{errors.miniGameTypes}</Banner>
    )}
    {errors.miniGameThemes !== null && (
      <Banner data-testid='rrt-catalog-error-mini-game-themes'>{errors.miniGameThemes}</Banner>
    )}
    {errors.prizeTables !== null && <Banner data-testid='rrt-catalog-error-prize-tables'>{errors.prizeTables}</Banner>}
  </>
)

interface CatalogFieldsProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
  miniGameTypes: readonly MiniGameTypeRow[]
  miniGameThemes: RandomRewardThemePickerBridge
  prizeTables: RandomRewardPrizeTablePickerBridge
  onMiniGameTypeChange: (nextId: number) => void
}

/** Renders the mini-game type / theme / prize-table dropdowns. */
export const CatalogFields: FC<CatalogFieldsProps> = ({
  value,
  errors,
  miniGameTypes,
  miniGameThemes,
  prizeTables,
  onChange,
  onMiniGameTypeChange,
}) => (
  <>
    <Field
      label='Mini-game type'
      error={errors.miniGameTypeId}
      slug='mini-game-type'
      hint='The mini-game the user plays to win their a reward.'
    >
      <Select
        data-testid='rrt-mini-game-type'
        value={(value.miniGameTypeId ?? 0) > 0 ? String(value.miniGameTypeId ?? 0) : ''}
        placeholder='Choose a mini-game type…'
        options={buildMiniGameTypeOptions(miniGameTypes)}
        error={errors.miniGameTypeId}
        onChange={(event) => onMiniGameTypeChange(Number(event.target.value))}
      />
    </Field>
    <Field
      label='Mini-game theme'
      error={errors.miniGameThemeId}
      slug='mini-game-theme'
      hint={(value.miniGameTypeId ?? 0) > 0 ? 'The theme to use for the mini-game' : 'Select a mini-game type first.'}
    >
      <RandomRewardThemePicker
        data-testid='rrt-mini-game-theme'
        bridge={miniGameThemes}
        miniGameTypeId={value.miniGameTypeId}
        max={1}
        value={value.miniGameThemeId === null ? [] : [String(value.miniGameThemeId)]}
        placeholder={(value.miniGameTypeId ?? 0) > 0 ? 'Choose a theme…' : 'Select a type first'}
        disabled={!((value.miniGameTypeId ?? 0) > 0)}
        error={errors.miniGameThemeId}
        onChange={(next) => {
          onChange({ miniGameThemeId: parsePositiveCatalogId(next[0]) })
        }}
      />
    </Field>
    <Field
      label='Prize table'
      error={errors.prizeTableId}
      slug='prize-table'
      hint='The prizes a user can win and their win probability.'
    >
      <RandomRewardPrizeTablePicker
        data-testid='rrt-prize-table'
        bridge={prizeTables}
        max={1}
        value={value.prizeTableId > 0 ? [String(value.prizeTableId)] : []}
        placeholder='Choose a prize table…'
        error={errors.prizeTableId}
        onChange={(next) => {
          onChange({ prizeTableId: parsePositiveCatalogId(next[0]) ?? 0 })
        }}
      />
    </Field>
  </>
)

interface PlacementSectionProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
  placementTypes: readonly PlacementTypeRow[]
}

/** Renders the placement-type toggle chips and selected-count footer. */
export const PlacementSection: FC<PlacementSectionProps> = ({ value, errors, onChange, placementTypes }) => {
  const hasCatalog = placementTypes.length > 0
  const hasError = errors.placements !== undefined && errors.placements.length > 0
  if (!hasCatalog) {
    return (
      <div data-testid='rrt-placements-section'>
        <EmptyState data-testid='rrt-placements-empty'>
          No placement types loaded — once the catalog arrives from Retool, chips appear here.
        </EmptyState>
      </div>
    )
  }
  const options = buildPlacementChipOptions(placementTypes)
  const selectedKeys = value.placements.map((placement) => String(placement.placementTypeId))
  const selectedCount = selectedKeys.length
  const onGroupChange = (nextKeys: readonly string[]): void => {
    const toggledPlacementTypeId = getToggledPlacementTypeId(selectedKeys, nextKeys)
    if (toggledPlacementTypeId === null) return
    onChange({
      placements: togglePlacement(value.placements, toggledPlacementTypeId),
    })
  }
  return (
    <div data-testid='rrt-placements-section'>
      <div className={styles.placementHeader}>
        <span
          className={styles.placementCount + (hasError ? ' ' + styles.placementCountError : '')}
          data-testid='rrt-placements-count'
        >
          {`${String(selectedCount)} / ${String(placementTypes.length)} selected`}
        </span>
      </div>
      {hasError && <Banner data-testid='rrt-placements-banner'>{errors.placements}</Banner>}
      <ToggleChipGroup
        data-testid='rrt-placement'
        options={options}
        value={selectedKeys}
        onChange={onGroupChange}
        hideDots
      />
    </div>
  )
}
