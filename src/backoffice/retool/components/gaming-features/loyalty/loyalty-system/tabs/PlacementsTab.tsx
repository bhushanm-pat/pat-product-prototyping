import { Badge, Checkbox, Field, FieldGrid, Select, Text } from '@/backoffice/retool/shared/ui'
import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { startCase } from '@/backoffice/retool/shared/text'
import { useState, type FC, type ReactNode } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/LoyaltySystemEditor.module.css'
import {
  type LoyaltyPlacement,
  type PlacementTemplateOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type {
  PlacementErrors,
  SystemErrors,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'
import {
  buildPlacementRows,
  firstThemeForRow,
  hasPlacementError,
  placementSubtitle,
  themeOptionsFor,
  togglePlacement,
  updatePlacement,
  type PlacementListRow,
} from './PlacementsTab.model'

/** Props for the Placements tab. */
export interface PlacementsTabProps {
  placements: readonly LoyaltyPlacement[]
  errors: SystemErrors['placements']
  placementTemplates: readonly PlacementTemplateOption[]
  onChange: (next: LoyaltyPlacement[]) => void
}

/** Placements tab — prod placement-template data with master/detail UI. */
export const PlacementsTab: FC<PlacementsTabProps> = ({ placements, errors, placementTemplates, onChange }) => {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const rows = buildPlacementRows(placementTemplates, placements)
  const safeIndex = Math.min(selectedIdx, Math.max(0, rows.length - 1))
  const activeCount = rows.filter((r) => r.activePlacement !== undefined).length

  const toggle = (row: PlacementListRow, active: boolean): void => {
    onChange(togglePlacement(placements, row, active))
  }

  const patch = (row: PlacementListRow, patchValue: Partial<LoyaltyPlacement>): void => {
    if (row.activeIndex < 0) return
    onChange(updatePlacement(placements, row.activeIndex, patchValue))
  }

  return (
    <MasterDetailSection<PlacementListRow>
      flushTop
      sectionTestid='editor-section-placements'
      data-testid='loyalty-placement'
      title={`Placements (${String(activeCount)}/${String(rows.length)} active)`}
      subtitle='Toggle each available loyalty placement on or off, then configure its theme.'
      errorMessage={errors.list}
      errorMessageTestid='loyalty-placements-banner'
      items={rows}
      selectedIndex={safeIndex}
      onSelect={setSelectedIdx}
      masterTitle='Placements'
      emptyMessage='No placement templates are available.'
      rowKey={(row) => row.rowKey}
      renderRow={(row, index) => renderPlacementRow(row, index, errors)}
      renderDetail={(row, index) => (
        <PlacementDetail
          row={row}
          index={index}
          errors={row.activeIndex >= 0 ? (errors.rows[row.activeIndex] ?? {}) : {}}
          onToggle={(active) => toggle(row, active)}
          onPatch={(patchValue) => patch(row, patchValue)}
        />
      )}
    />
  )
}

/** Render one left-pane placement row. */
function renderPlacementRow(
  row: PlacementListRow,
  index: number,
  errors: SystemErrors['placements'],
): {
  leading: ReactNode
  title: string
  subtitle: string
  trailing: ReactNode
  hasError: boolean
} {
  const active = row.activePlacement !== undefined
  return {
    leading: leadingIndex(index),
    title: row.name,
    subtitle: row.unknown ? 'Loaded placement template is not in the current catalog' : placementSubtitle(row),
    trailing: (
      <Badge
        tone={active ? 'success' : 'neutral'}
        size='sm'
        data-testid={`loyalty-placement-row-${String(index)}-status`}
      >
        {active ? 'Active' : 'Off'}
      </Badge>
    ),
    hasError: row.activeIndex >= 0 && hasPlacementError(errors.rows[row.activeIndex] ?? {}),
  }
}

/** Props for one right-pane placement detail editor. */
interface PlacementDetailProps {
  row: PlacementListRow
  index: number
  errors: PlacementErrors
  onToggle: (active: boolean) => void
  onPatch: (patch: Partial<LoyaltyPlacement>) => void
}

/** Right-pane detail: activation toggle + loyalty placement config. */
const PlacementDetail: FC<PlacementDetailProps> = ({ row, index, errors, onToggle, onPatch }) => {
  const active = row.activePlacement !== undefined
  const slug = `loyalty-placement-${String(index)}`
  return (
    <article className={styles.placementDetail} data-testid={`${slug}-detail`}>
      <header className={styles.placementDetailHeader}>
        <div className={styles.placementDetailTitleBlock}>
          <Text as='strong' size='xl' tone='strong'>
            {row.name}
          </Text>
          <Text as='span' size='sm' tone='muted'>
            {row.unknown ? `Placement template id ${String(row.placementTemplateId)}` : placementSubtitle(row)}
          </Text>
        </div>
        <Badge tone={active ? 'success' : 'neutral'} data-testid={`${slug}-detail-status`}>
          {active ? 'Active' : 'Off'}
        </Badge>
      </header>

      <div className={styles.placementToggleRow}>
        <Checkbox
          data-testid={`${slug}-active`}
          label='Active placement'
          checked={active}
          onChange={(event) => onToggle(event.target.checked)}
        />
      </div>

      {row.activePlacement === undefined ? (
        <div className={styles.placementInactive}>
          <Text as='p' size='sm' tone='muted' data-testid={`${slug}-inactive-hint`}>
            Turn this placement on to configure its theme.
          </Text>
        </div>
      ) : (
        <PlacementConfigFields row={row} slug={slug} errors={errors} onPatch={onPatch} />
      )}
    </article>
  )
}

/** Props for active placement config fields. */
interface PlacementConfigFieldsProps {
  row: PlacementListRow
  slug: string
  errors: PlacementErrors
  onPatch: (patch: Partial<LoyaltyPlacement>) => void
}

/** Active placement type and theme controls. */
const PlacementConfigFields: FC<PlacementConfigFieldsProps> = ({ row, slug, errors, onPatch }) => (
  <FieldGrid>
    <Field label='Type' slug={`${slug}-type`}>
      <Text data-testid={`${slug}-type`} tone='muted'>
        {startCase(row.type)}
      </Text>
    </Field>
    <Field label='Theme' error={errors.theme} slug={`${slug}-theme`}>
      <Select
        data-testid={`${slug}-theme`}
        options={themeOptionsFor(row)}
        placeholder={row.themes.length === 0 ? 'No options' : undefined}
        value={row.activePlacement?.theme ?? firstThemeForRow(row)}
        error={errors.theme}
        onChange={(event) => onPatch({ theme: event.target.value })}
      />
    </Field>
  </FieldGrid>
)
