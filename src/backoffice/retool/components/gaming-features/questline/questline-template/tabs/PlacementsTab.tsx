/**
 * PlacementsTab — catalog-backed placement surface editor. The left pane lists
 * every placement template available for the brand; each row toggles one
 * `PlacementConfig` in/out of the questline DTO and the right pane edits the
 * selected active placement's theme and URLs.
 */

import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import {
  Badge,
  Checkbox,
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Select,
  Text,
} from '@/backoffice/retool/shared/ui'
import { useEffect, useState, type FC, type ReactNode } from 'react'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import type {
  PlacementConfig,
  QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import {
  buildPlacementRows,
  hasPlacementError,
  placementTypeLabel,
  themeOptionsFor,
  togglePlacement,
  type PlacementListRow,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/placementRows'
import { placementUsesSecondaryUrl } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/placementRules'
import type {
  PlacementErrors,
  TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'

/** Props for `PlacementsTab`. */
export interface PlacementsTabProps {
  template: QuestlineTemplate
  errors: TemplateErrors
  catalogs: QuestlineRetoolInputs['catalogs']
  onChange: (next: QuestlineTemplate) => void
}

/** Placements tab — one row per available placement template. */
export const PlacementsTab: FC<PlacementsTabProps> = ({ template, errors, catalogs, onChange }) => {
  const [selectedIdx, setSelectedIdx] = useState(0)

  useEffect(() => {
    catalogs.placementTemplates.ensure()
  }, [catalogs.placementTemplates])

  const rows = buildPlacementRows(catalogs.placementTemplates.data, template.placements)
  const safeIndex = Math.min(selectedIdx, Math.max(0, rows.length - 1))
  const activeCount = rows.filter((r) => r.activePlacement !== undefined).length

  const setPlacements = (placements: PlacementConfig[]): void => onChange({ ...template, placements })

  const toggle = (row: PlacementListRow, active: boolean): void => {
    setPlacements(togglePlacement(template.placements, row, active))
  }

  const patch = (row: PlacementListRow, patchValue: Partial<PlacementConfig>) => {
    if (row.activeIndex < 0) return
    setPlacements(
      template.placements.map((placement, index) =>
        index === row.activeIndex ? { ...placement, ...patchValue } : placement,
      ),
    )
  }

  return (
    <MasterDetailSection<PlacementListRow>
      flushTop
      sectionTestid='editor-section-placements'
      data-testid='placements'
      title={`Placements (${String(activeCount)}/${String(rows.length)} active)`}
      subtitle='Toggle available questline surfaces on or off, then configure theme and URL values for the selected placement.'
      errorMessage={errors.placements}
      errorMessageTestid='placements-error'
      items={rows}
      selectedIndex={safeIndex}
      onSelect={setSelectedIdx}
      masterTitle='Placement surfaces'
      emptyMessage={
        catalogs.placementTemplates.isLoading ? 'Loading placement templates…' : 'No placement templates are available.'
      }
      rowKey={(row) => row.placementTemplateId}
      renderRow={(row, index) => renderPlacementRow(row, index, errors)}
      renderDetail={(row, index) => (
        <PlacementDetail
          row={row}
          index={index}
          error={errors.placementsPerIndex.get(row.activeIndex)}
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
  errors: TemplateErrors,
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
    subtitle: row.unknown
      ? 'Loaded placement template is not in the current catalog'
      : `${placementTypeLabel(row.type)} · ${row.featureId ?? 'no feature id'}`,
    trailing: (
      <Badge tone={active ? 'success' : 'neutral'} size='sm' data-testid={`placement-${String(index)}-row-status`}>
        {active ? 'Active' : 'Off'}
      </Badge>
    ),
    hasError: hasPlacementError(errors.placementsPerIndex.get(row.activeIndex)),
  }
}

/** Props for the right-pane placement detail editor. */
interface PlacementDetailProps {
  row: PlacementListRow
  index: number
  error: PlacementErrors | undefined
  onToggle: (active: boolean) => void
  onPatch: (patch: Partial<PlacementConfig>) => void
}

/** Right-pane detail: activation toggle + full questline placement config. */
const PlacementDetail: FC<PlacementDetailProps> = ({ row, index, error, onToggle, onPatch }) => {
  const slug = `placement-${String(index)}`
  const active = row.activePlacement !== undefined
  return (
    <article className={styles.placementDetail} data-testid={`${slug}-detail`}>
      <header className={styles.placementDetailHeader}>
        <div className={styles.placementDetailTitleBlock}>
          <Text as='strong' size='xl' tone='strong'>
            {row.name}
          </Text>
          <Text as='span' size='sm' tone='muted'>
            {row.unknown
              ? `Placement template id ${String(row.placementTemplateId)}`
              : `${placementTypeLabel(row.type)} · ${row.featureId ?? 'no feature id'}`}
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
            Turn this placement on to configure its theme and artwork URLs.
          </Text>
        </div>
      ) : (
        <>
          <PlacementPickerRow row={row} placement={row.activePlacement} slug={slug} error={error} onPatch={onPatch} />
          <PlacementUrlsRow row={row.activePlacement} slug={slug} error={error} onPatch={onPatch} />
        </>
      )}
    </article>
  )
}

/** Shared props for active-placement config groups. */
interface PlacementSubProps {
  row: PlacementConfig
  slug: string
  error: PlacementErrors | undefined
  onPatch: (patch: Partial<PlacementConfig>) => void
}

/** Renders template identity, type, and theme selector. */
const PlacementPickerRow: FC<
  Omit<PlacementSubProps, 'row'> & {
    row: PlacementListRow
    placement: PlacementConfig
  }
> = ({ row, placement, slug, error, onPatch }) => {
  const themeOptions = themeOptionsFor(row, placement)
  return (
    <FieldGrid>
      <Field label='Placement template' error={error?.placementTemplateId} slug={`${slug}-template-id`}>
        <Text data-testid={`${slug}-template-id`} tone='muted'>
          {row.name}
        </Text>
      </Field>
      <Field label='Type' slug={`${slug}-type`}>
        <Text data-testid={`${slug}-type`} tone='muted'>
          {placementTypeLabel(placement.type)}
        </Text>
      </Field>
      <Field label='Theme' error={error?.theme} slug={`${slug}-theme`}>
        <Select
          data-testid={`${slug}-theme`}
          value={placement.theme}
          options={themeOptions}
          error={error?.theme}
          onChange={(e) => onPatch({ theme: e.target.value })}
        />
      </Field>
    </FieldGrid>
  )
}

/** Renders the placement's primary + secondary artwork URL inputs. */
const PlacementUrlsRow: FC<PlacementSubProps> = ({ row, slug, error, onPatch }) => {
  const showUrl2 = placementUsesSecondaryUrl(row.type)
  return (
    <ImageUrlGrid
      heading='Placement URLs'
      description='URL fields saved by the production questline admin DTO.'
      data-testid={`${slug}-artwork-urls`}
    >
      <ImageUrlSlot
        label={row.type === 'INBOX_NOTIFICATION' ? 'Stage 1 URL' : 'Icon URL'}
        description='Primary placement URL shown to the player.'
        error={error?.url1}
        value={row.url1}
        onChange={(v) => onPatch({ url1: v.length === 0 ? null : v })}
        data-testid={`${slug}-url1`}
      />
      {showUrl2 ? (
        <ImageUrlSlot
          label={row.type === 'INBOX_NOTIFICATION' ? 'Stage 2 URL' : 'Icon URL 2'}
          description='Secondary URL for split-placement surfaces.'
          error={error?.url2}
          value={row.url2}
          onChange={(v) => onPatch({ url2: v.length === 0 ? null : v })}
          data-testid={`${slug}-url2`}
        />
      ) : null}
    </ImageUrlGrid>
  )
}
