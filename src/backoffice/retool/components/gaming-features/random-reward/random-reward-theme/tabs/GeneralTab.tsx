import { Button, Banner, CounterHint, Field, Input, Select } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC, ReactNode } from 'react'
import type { ThemeBranchKind } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/branch'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/RandomRewardThemeEditor.module.css'
import type {
  MiniGameType,
  RandomRewardTheme,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import type { CloneController } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/bridge/useEditorState'
import type { ThemeErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/validation'

// Mirrors prod admin DTO length caps.
const NAME_MAX = 128
const FEATURE_KEY_MAX = 64

/** Props for the General tab. */
export interface GeneralTabProps {
  value: RandomRewardTheme
  errors: ThemeErrors
  isEdit: boolean
  branch: ThemeBranchKind
  miniGames: readonly MiniGameType[]
  miniGamesLoading: boolean
  miniGamesError: string | null
  clone: CloneController
  onNameChange: (name: string) => void
  onFeatureKeyChange: (key: string) => void
  onMiniGameChange: (key: string) => void
}

/**
 * General tab — identity (name, feature key) + mini-game type picker,
 * followed by the prod-style clone-current affordance for mystery chest.
 */
export const GeneralTab: FC<GeneralTabProps> = ({
  value,
  errors,
  isEdit,
  branch,
  miniGames,
  miniGamesLoading,
  miniGamesError,
  clone,
  onNameChange,
  onFeatureKeyChange,
  onMiniGameChange,
}) => (
  <>
    <EditorSection
      flushTop
      title='General'
      subtitle='Give this theme a human name and pick which mini-game it styles.'
      data-testid='rrth-tabpanel-general'
    >
      <div className={styles.tabPanelStack}>
        {miniGamesError !== null && <Banner data-testid='rrth-catalog-error-mini-games'>{miniGamesError}</Banner>}
        <div className={styles.fieldGrid3}>
          <IdentityFields
            value={value}
            errors={errors}
            isEdit={isEdit}
            onNameChange={onNameChange}
            onFeatureKeyChange={onFeatureKeyChange}
          />
          <MiniGameField
            value={value}
            errors={errors}
            isEdit={isEdit}
            branch={branch}
            miniGames={miniGames}
            miniGamesLoading={miniGamesLoading}
            onMiniGameChange={onMiniGameChange}
          />
        </div>
      </div>
    </EditorSection>
    {branch === 'details' && (
      <EditorSection
        title='Clone current theme'
        subtitle='Create a new unsaved copy of the current mystery-chest theme.'
        data-testid='rrth-section-clone'
      >
        <CloneSection clone={clone} />
      </EditorSection>
    )}
  </>
)

/** Props for the theme name + feature-key identity row. */
interface IdentityFieldsProps {
  value: RandomRewardTheme
  errors: ThemeErrors
  isEdit: boolean
  onNameChange: (name: string) => void
  onFeatureKeyChange: (key: string) => void
}

/** Renders the theme name and feature-key inputs with hints. */
const IdentityFields: FC<IdentityFieldsProps> = ({ value, errors, isEdit, onNameChange, onFeatureKeyChange }) => (
  <>
    <Field
      label='Name'
      error={errors.name}
      slug='theme-name'
      hint={
        <CounterHint
          length={value.name.length}
          max={NAME_MAX}
          helper='Shown in the theme catalog and admin dropdowns.'
          data-testid='theme-name-counter'
        />
      }
    >
      <Input
        data-testid='theme-name'
        value={value.name}
        placeholder='e.g. Halloween Mystery Chest'
        error={errors.name}
        maxLength={NAME_MAX + 20}
        onChange={(e) => onNameChange(e.target.value)}
      />
    </Field>
    <Field label='Feature key' error={errors.featureKey} slug='theme-feature-key' hint={renderFeatureKeyHint(isEdit)}>
      <Input
        data-testid='theme-feature-key'
        value={value.featureKey}
        placeholder='halloween_mystery_chest'
        error={errors.featureKey}
        maxLength={FEATURE_KEY_MAX + 20}
        onChange={(e) => onFeatureKeyChange(e.target.value)}
      />
    </Field>
  </>
)

/** Props for the mini-game type select that drives configuration branch. */
interface MiniGameFieldProps {
  value: RandomRewardTheme
  errors: ThemeErrors
  isEdit: boolean
  branch: ThemeBranchKind
  miniGames: readonly MiniGameType[]
  miniGamesLoading: boolean
  onMiniGameChange: (key: string) => void
}

/** Renders the mini-game-type dropdown with branch-specific hint. */
const MiniGameField: FC<MiniGameFieldProps> = ({
  value,
  errors,
  isEdit,
  branch,
  miniGames,
  miniGamesLoading,
  onMiniGameChange,
}) => {
  const options = miniGames.map((m) => ({ value: m.featureKey, label: m.name }))
  return (
    <Field
      label='Mini-game type'
      error={errors.miniGameTypeFeatureKey}
      slug='theme-mini-game'
      hint={renderMiniGameHint(miniGamesLoading, branch, isEdit)}
    >
      <Select
        data-testid='theme-mini-game'
        options={options}
        placeholder='— choose —'
        value={value.miniGameTypeFeatureKey}
        error={errors.miniGameTypeFeatureKey}
        disabled={isEdit}
        onChange={(e) => onMiniGameChange(e.target.value)}
      />
    </Field>
  )
}

/** Render the feature-key field hint (immutable in edit, auto-gen in new). */
function renderFeatureKeyHint(isEdit: boolean): ReactNode {
  if (isEdit) {
    return <span className={styles.autoKeyHint}>Immutable once the theme is saved — used in API payloads.</span>
  }
  return <span className={styles.autoKeyHint}>Auto-generated from the name. Edit to override.</span>
}

/** Render the mini-game field hint that varies by configuration branch. */
function renderMiniGameHint(loading: boolean, branch: ThemeBranchKind, isEdit: boolean): ReactNode {
  if (isEdit) return 'Mini-game type is set when the theme is created.'
  if (loading) return 'Loading mini-games…'
  if (branch === 'none') {
    return 'The mini-game controls which configuration surface the tabs below expose.'
  }
  if (branch === 'hidden') {
    return 'This mini-game is reserved for platform control — the configurator is hidden.'
  }
  return (
    <span className={styles.miniGameHint}>
      <span>Configuration surface:</span>
      <span className={styles.miniGameHintHighlight}>
        {branch === 'figma-wheel' ? 'Figma wheel (13 image slots + theme JSON)' : 'Mystery chest (single JSON blob)'}
      </span>
    </span>
  )
}

/** Props for the clone-current section (mystery-chest only). */
interface CloneSectionProps {
  clone: CloneController
}

/** Renders prod's clone-current action. */
const CloneSection: FC<CloneSectionProps> = ({ clone }) => (
  <Field
    label='Current theme'
    slug='theme-clone'
    hint='Creates a new unsaved copy with name Copy and feature key -copy.'
  >
    <div className={styles.cloneRow}>
      <Button
        data-testid='theme-clone-apply'
        variant='secondary'
        disabled={!clone.canApply}
        title={clone.reason}
        onClick={clone.onApply}
      >
        Clone theme
      </Button>
    </div>
    <span className={styles.clonePreview} data-testid='theme-clone-status'>
      {clone.reason}
    </span>
  </Field>
)
