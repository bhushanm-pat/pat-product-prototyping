import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { Badge, Checkbox, Field, FieldGrid, Select, Text } from '@/backoffice/retool/shared/ui'
import { useState, type FC, type ReactNode } from 'react'
import type {
  Placement,
  PlacementTheme,
  PlacementType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/ChainOfferTemplateEditor.module.css'
import {
  buildPlacementRows,
  parsePlacementThemeId,
  placementDetailSubtitle,
  placementThemeOptions,
  rowHasError,
  themeHint,
  togglePlacement,
  upsertPlacement,
  type PlacementListRow,
} from './PlacementsTab.model'

/** Props for the Placements tab. */
export interface PlacementsTabProps {
  placements: Placement[]
  placementTypes: readonly PlacementType[]
  placementThemes: readonly PlacementTheme[]
  errors: ChainOfferTemplateErrors
  onChange: (next: Placement[]) => void
}

/** Placements tab — catalog-backed master/detail toggle list. */
export const PlacementsTab: FC<PlacementsTabProps> = ({
  placements,
  placementTypes,
  placementThemes,
  errors,
  onChange,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const rows = buildPlacementRows(placementTypes, placements)
  const safeIndex = Math.min(selectedIdx, Math.max(0, rows.length - 1))
  const activeCount = rows.filter((r) => r.activePlacement !== undefined).length
  const onToggle = (row: PlacementListRow, active: boolean): void => {
    onChange(togglePlacement(placements, row.typeId, active))
  }
  const onThemeChange = (row: PlacementListRow, themeId: number | null): void => {
    onChange(upsertPlacement(placements, row.typeId, themeId))
  }

  return (
    <MasterDetailSection<PlacementListRow>
      flushTop
      sectionTestid='editor-section-placements'
      data-testid='chain-placement'
      title={`Placements (${String(activeCount)}/${String(rows.length)} active)`}
      subtitle="Toggle each available surface on or off, then configure the selected placement's theme."
      errorMessage={errors.placements}
      errorMessageTestid='chain-placements-banner'
      items={rows}
      selectedIndex={safeIndex}
      onSelect={setSelectedIdx}
      masterTitle='Placement surfaces'
      emptyMessage='No placement types are available.'
      rowKey={(row) => row.typeId}
      renderRow={(row, index) => renderPlacementRow(row, index, errors)}
      renderDetail={(row, index) => (
        <PlacementDetail
          index={index}
          row={row}
          themes={placementThemes}
          errors={errors.placementErrors.get(row.activeIndex)}
          onToggle={(active) => onToggle(row, active)}
          onThemeChange={(themeId) => onThemeChange(row, themeId)}
        />
      )}
    />
  )
}

/** Map a PlacementListRow to the props ListDetail needs for one master-list row. */
function renderPlacementRow(
  row: PlacementListRow,
  index: number,
  errors: ChainOfferTemplateErrors,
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
    subtitle: row.unknown ? 'Loaded placement type is not in the current catalog' : (row.featureKey ?? row.code),
    trailing: (
      <Badge
        tone={active ? 'success' : 'neutral'}
        size='sm'
        data-testid={`chain-placement-row-${String(index)}-status`}
      >
        {active ? 'Active' : 'Off'}
      </Badge>
    ),
    hasError: rowHasError(row, errors),
  }
}

/** Props for the placement detail panel (right pane of the master/detail). */
interface PlacementDetailProps {
  index: number
  row: PlacementListRow
  themes: readonly PlacementTheme[]
  errors: { placementTypeId?: string; placementTypeThemeId?: string } | undefined
  onToggle: (active: boolean) => void
  onThemeChange: (themeId: number | null) => void
}

/** Detail pane: enables the placement and picks the matching theme. */
const PlacementDetail: FC<PlacementDetailProps> = ({ index, row, themes, errors, onToggle, onThemeChange }) => {
  const active = row.activePlacement !== undefined
  const themeOptions = placementThemeOptions(themes)
  return (
    <article className={styles.placementDetail} data-testid={`chain-placement-detail-${String(index)}`}>
      <header className={styles.placementDetailHeader}>
        <div className={styles.placementDetailTitleBlock}>
          <Text as='strong' size='xl' tone='strong'>
            {row.name}
          </Text>
          <Text as='span' size='sm' tone='muted'>
            {placementDetailSubtitle(row)}
          </Text>
        </div>
        <Badge tone={active ? 'success' : 'neutral'} data-testid={`chain-placement-detail-${String(index)}-status`}>
          {active ? 'Active' : 'Off'}
        </Badge>
      </header>
      <div className={styles.placementToggleRow}>
        <Checkbox
          data-testid={`chain-placement-active-${String(index)}`}
          label='Active placement'
          checked={active}
          onChange={(event) => onToggle(event.target.checked)}
        />
      </div>
      <FieldGrid>
        <Field
          label='Theme Instance'
          error={errors?.placementTypeThemeId}
          hint={themeHint(active, themeOptions.length)}
          slug={`chain-placement-theme-${String(index)}`}
        >
          <Select
            data-testid={`chain-placement-theme-${String(index)}`}
            options={themeOptions}
            placeholder='Select an option'
            value={
              row.activePlacement?.placementTypeThemeId !== null &&
              row.activePlacement?.placementTypeThemeId !== undefined
                ? String(row.activePlacement.placementTypeThemeId)
                : ''
            }
            error={errors?.placementTypeThemeId}
            disabled={!active}
            onChange={(event) => {
              onThemeChange(parsePlacementThemeId(event.target.value))
            }}
          />
        </Field>
      </FieldGrid>
    </article>
  )
}
