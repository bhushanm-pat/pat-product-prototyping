import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type { PlacementCatalogRow } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import { isNonEmptyString, isRecord, toPositiveInteger } from '@/backoffice/retool/shared/retool'
import { EMPTY_PLACEMENT, PLACEMENT_TYPE_VALUES, type PlacementConfig, type PlacementType } from './types'
import type { PlacementErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import { coerceOneOf } from './coercePrimitives'

const PLACEMENT_TYPE_LABELS: Record<PlacementType, string> = {
  HOME_ICON: 'Home icon',
  HOME_CENTER_STAGE: 'Home center stage',
  INBOX_NOTIFICATION: 'Inbox notification',
  IN_GAME_ICON: 'In-game icon',
  IN_GAME_HEADER_WIDGET: 'In-game header widget',
  POP_UP: 'Pop-up',
}

/** Row shape rendered in the placements master list. */
export interface PlacementListRow {
  placementTemplateId: number
  name: string
  type: PlacementType
  featureId: string | null
  catalogThemes: readonly string[]
  activeIndex: number
  activePlacement: PlacementConfig | undefined
  unknown: boolean
}

/** Build rows from the catalog plus any loaded placement not present there. */
export function buildPlacementRows(
  rawCatalog: readonly unknown[],
  placements: readonly PlacementConfig[],
): PlacementListRow[] {
  const catalog = normalizePlacementCatalog(rawCatalog)
  const activeByTemplate = new Map<number, { placement: PlacementConfig; index: number }>()
  placements.forEach((placement, index) => {
    if (placement.placementTemplateId > 0 && !activeByTemplate.has(placement.placementTemplateId)) {
      activeByTemplate.set(placement.placementTemplateId, { placement, index })
    }
  })

  const knownRows = catalog.map((template) =>
    toPlacementRow({
      placementTemplateId: template.placementTemplateId,
      name: template.name,
      type: asPlacementType(template.type),
      featureId: template.featureId.length > 0 ? template.featureId : null,
      catalogThemes: template.themes,
      active: activeByTemplate.get(template.placementTemplateId),
      unknown: false,
    }),
  )

  const knownIds = new Set(catalog.map((t) => t.placementTemplateId))
  const unknownRows = Array.from(activeByTemplate.entries())
    .filter(([placementTemplateId]) => !knownIds.has(placementTemplateId))
    .map(([placementTemplateId, active]) =>
      toPlacementRow({
        placementTemplateId,
        name: `Unknown placement ${String(placementTemplateId)}`,
        type: active.placement.type,
        featureId: null,
        catalogThemes: [active.placement.theme],
        active,
        unknown: true,
      }),
    )

  return [...knownRows, ...unknownRows]
}

/** Normalize Retool aggregate output and older id/name field variants. */
function normalizePlacementCatalog(rawCatalog: readonly unknown[]): PlacementCatalogRow[] {
  const first = rawCatalog[0]
  if (rawCatalog.length === 1 && isRecord(first) && Array.isArray(first.placement_templates)) {
    return normalizePlacementCatalog(first.placement_templates)
  }
  return rawCatalog.flatMap((row) => {
    if (!isRecord(row)) return []
    const id = readCatalogId(row)
    if (id === null) return []
    const type = asPlacementType(isNonEmptyString(row.type) ? row.type : 'HOME_ICON')
    const name = isNonEmptyString(row.name) ? row.name : placementTypeLabel(type)
    return [
      {
        placementTemplateId: id,
        name,
        type,
        featureId: isNonEmptyString(row.featureId) ? row.featureId : '',
        themes: readCatalogThemes(row),
      },
    ]
  })
}

/** Read catalog id from the intended field or deployed Retool's `id` field. */
function readCatalogId(row: Record<string, unknown>): number | null {
  return toPositiveInteger(row.placementTemplateId ?? row.id)
}

/** Coerce catalog theme list without hiding invalid row shape entirely. */
function readCatalogThemes(row: Record<string, unknown>): string[] {
  if (!Array.isArray(row.themes)) return ['default']
  const themes = row.themes.filter(isNonEmptyString)
  return themes.length > 0 ? themes : ['default']
}

/** Args for turning a catalog row into a master-list row. */
interface ToPlacementRowArgs {
  placementTemplateId: number
  name: string
  type: PlacementType
  featureId: string | null
  catalogThemes: readonly string[]
  active: { placement: PlacementConfig; index: number } | undefined
  unknown: boolean
}

/** Normalize one catalog row + optional active placement into ListDetail data. */
function toPlacementRow(args: ToPlacementRowArgs): PlacementListRow {
  return {
    placementTemplateId: args.placementTemplateId,
    name: args.name,
    type: args.active?.placement.type ?? args.type,
    featureId: args.featureId,
    catalogThemes: args.catalogThemes,
    activeIndex: args.active?.index ?? -1,
    activePlacement: args.active?.placement,
    unknown: args.unknown,
  }
}

/** Add/remove one placement from the questline template. */
export function togglePlacement(
  placements: readonly PlacementConfig[],
  row: PlacementListRow,
  active: boolean,
): PlacementConfig[] {
  if (!active) {
    return placements.filter((p) => p.placementTemplateId !== row.placementTemplateId)
  }
  const existing = placements.find((p) => p.placementTemplateId === row.placementTemplateId)
  return upsertPlacement(placements, existing ?? createPlacement(row))
}

/** Replace first placement with same template id, dropping duplicates on edit. */
function upsertPlacement(placements: readonly PlacementConfig[], nextPlacement: PlacementConfig): PlacementConfig[] {
  let replaced = false
  const next: PlacementConfig[] = []
  placements.forEach((placement) => {
    if (placement.placementTemplateId !== nextPlacement.placementTemplateId) {
      next.push(placement)
      return
    }
    if (!replaced) {
      next.push(nextPlacement)
      replaced = true
    }
  })
  if (!replaced) next.push(nextPlacement)
  return next
}

/** Create the DTO entry used when a catalog placement is toggled on. */
function createPlacement(row: PlacementListRow): PlacementConfig {
  return {
    ...EMPTY_PLACEMENT,
    placementTemplateId: row.placementTemplateId,
    type: row.type,
    theme: firstTheme(row.catalogThemes),
  }
}

/** Theme options shown for the active placement. */
export function themeOptionsFor(row: PlacementListRow, placement: PlacementConfig): SelectOption[] {
  const values = uniqueStrings(row.catalogThemes.length > 0 ? row.catalogThemes : ['default'])
  if (placement.theme.length > 0 && !values.includes(placement.theme)) {
    values.push(placement.theme)
  }
  return values.map((theme) => ({ value: theme, label: theme }))
}

/** Return the first catalog theme, preserving prod's `default` fallback. */
function firstTheme(themes: readonly string[]): string {
  return themes[0] ?? 'default'
}

/** De-dupe truthy strings while preserving order. */
function uniqueStrings(values: readonly string[]): string[] {
  const out: string[] = []
  values.forEach((value) => {
    if (value.length > 0 && !out.includes(value)) out.push(value)
  })
  return out
}

/** Type guard for catalog strings. */
function asPlacementType(value: string): PlacementType {
  return coerceOneOf(value, PLACEMENT_TYPE_VALUES, 'HOME_ICON')
}

/** Human-readable placement type label. */
export function placementTypeLabel(type: PlacementType): string {
  return PLACEMENT_TYPE_LABELS[type]
}

/** True when any field on the placement row has an error. */
export function hasPlacementError(error: PlacementErrors | undefined): boolean {
  if (error === undefined) return false
  return hasPresentMessages([error.placementTemplateId, error.theme, error.url1, error.url2])
}
