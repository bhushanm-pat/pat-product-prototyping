import { Banner } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { RandomRewardPrizeTablePickerBridge } from '@/backoffice/retool/shared/pickers/random-reward-prize-table-picker'
import type { RandomRewardThemePickerBridge } from '@/backoffice/retool/shared/pickers/random-reward-theme-picker'
import type { FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/RandomRewardTemplateEditor.module.css'
import type {
  MiniGameTypeRow,
  PlacementTypeRow,
  RandomRewardTemplate,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'
import {
  CatalogErrorBanners,
  CatalogFields,
  FlagFields,
  type GeneralTabCatalogErrors,
  IdentityFields,
  PlacementSection,
  TagsEditorField,
} from './GeneralTab.sections'

/** Props for the General tab. */
export interface GeneralTabProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
  catalogErrors: GeneralTabCatalogErrors
  miniGameTypes: readonly MiniGameTypeRow[]
  miniGameThemes: RandomRewardThemePickerBridge
  prizeTables: RandomRewardPrizeTablePickerBridge
  placementTypes: readonly PlacementTypeRow[]
  tagSuggestions: readonly string[]
  onMiniGameTypeChange: (nextId: number) => void
}

/**
 * The General tab — identity + flags + placements, then a separate
 * "Game configuration" section for the mini-game / theme / prize-table
 * selections. Mirrors prod `RandomRewardsTemplatesEditFormGeneral` which
 * bundles Basic Info, Game Configuration, and Placement into one tab with
 * visually distinct sub-sections.
 */
export const GeneralTab: FC<GeneralTabProps> = ({
  value,
  errors,
  onChange,
  miniGameTypes,
  miniGameThemes,
  prizeTables,
  placementTypes,
  tagSuggestions,
  catalogErrors,
  onMiniGameTypeChange,
}) => {
  return (
    <>
      <EditorSection
        flushTop
        title='General'
        subtitle='Name this campaign and flip its publish flags.'
        data-testid='rrt-tabpanel-general'
      >
        <div className={styles.tabPanelStack}>
          <div className={styles.fieldGrid2}>
            <IdentityFields value={value} errors={errors} onChange={onChange} />
          </div>
          <TagsEditorField value={value.tags} suggestions={tagSuggestions} onChange={(tags) => onChange({ tags })} />
          <FlagFields value={value} onChange={onChange} />
        </div>
      </EditorSection>
      <EditorSection
        title='Placement types'
        subtitle='Where players will see this campaign in the app.'
        data-testid='rrt-section-placements'
      >
        <div className={styles.tabPanelStack}>
          {catalogErrors.placementTypes !== null && (
            <Banner data-testid='rrt-catalog-error-placement-types'>{catalogErrors.placementTypes}</Banner>
          )}
          <PlacementSection value={value} errors={errors} onChange={onChange} placementTypes={placementTypes} />
        </div>
      </EditorSection>
      <EditorSection
        title='Game configuration'
        subtitle='Which mini-game mechanic plays, with what theme, and the prize table it draws from.'
        data-testid='rrt-section-game-config'
      >
        <div className={styles.tabPanelStack}>
          <CatalogErrorBanners errors={catalogErrors} />
          <div className={styles.fieldGrid3}>
            <CatalogFields
              value={value}
              errors={errors}
              onChange={onChange}
              miniGameTypes={miniGameTypes}
              miniGameThemes={miniGameThemes}
              prizeTables={prizeTables}
              onMiniGameTypeChange={onMiniGameTypeChange}
            />
          </div>
        </div>
      </EditorSection>
    </>
  )
}
