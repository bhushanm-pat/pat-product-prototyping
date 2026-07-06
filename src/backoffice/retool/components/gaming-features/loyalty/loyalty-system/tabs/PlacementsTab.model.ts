import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import { startCase } from '@/backoffice/retool/shared/text'
import type {
  LoyaltyPlacement,
  PlacementTemplateOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { PlacementErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** Row shape rendered in the Placements master list. */
export interface PlacementListRow {
  rowKey: string
  type: string
  placementTemplateId: number
  name: string
  featureId: string | null
  themes: readonly string[]
  activeIndex: number
  activePlacement: LoyaltyPlacement | undefined
  unknown: boolean
}

/** Build rows from prod placement-template catalog plus unknown active rows. */
export function buildPlacementRows(
  templates: readonly PlacementTemplateOption[],
  placements: readonly LoyaltyPlacement[],
): PlacementListRow[] {
  const activeByTemplate = new Map<number, { placement: LoyaltyPlacement; index: number }>()
  placements.forEach((placement, index) => {
    if (placement.placementTemplateId > 0 && !activeByTemplate.has(placement.placementTemplateId)) {
      activeByTemplate.set(placement.placementTemplateId, { placement, index })
    }
  })

  const knownRows = templates.map((template) => knownPlacementRow(template, activeByTemplate.get(template.id)))
  const knownIds = new Set(templates.map((template) => template.id))
  const unknownRows = Array.from(activeByTemplate.entries())
    .filter(([placementTemplateId]) => !knownIds.has(placementTemplateId))
    .map(([_placementTemplateId, active]) => unknownPlacementRow(active.placement, active.index))

  return [...knownRows, ...unknownRows]
}

/** Add or remove one prod placement-template row. */
export function togglePlacement(
  placements: readonly LoyaltyPlacement[],
  row: PlacementListRow,
  active: boolean,
): LoyaltyPlacement[] {
  if (!active) {
    return placements.filter((placement) => placement.placementTemplateId !== row.placementTemplateId)
  }
  const existing = placements.find((placement) => placement.placementTemplateId === row.placementTemplateId)
  return upsertPlacement(
    placements,
    existing ?? {
      placementTemplateId: row.placementTemplateId,
      theme: firstThemeForRow(row),
    },
  )
}

/** Update one active placement row by array index. */
export function updatePlacement(
  placements: readonly LoyaltyPlacement[],
  index: number,
  patch: Partial<LoyaltyPlacement>,
): LoyaltyPlacement[] {
  return placements.map((placement, currentIndex) => (currentIndex === index ? { ...placement, ...patch } : placement))
}

/** Theme dropdown options for one prod placement template. */
export function themeOptionsFor(row: PlacementListRow): SelectOption[] {
  const values = [...row.themes]
  const current = row.activePlacement?.theme
  if (current !== undefined && current.length > 0 && !values.includes(current)) {
    values.push(current)
  }
  return values.map((theme) => ({ value: theme, label: startCase(theme) }))
}

/** Default theme for a row's template. */
export function firstThemeForRow(row: PlacementListRow): string {
  return row.themes[0] ?? ''
}

/** Placement row subtitle used in the master row and detail header. */
export function placementSubtitle(row: PlacementListRow): string {
  return `${startCase(row.type)} · ${row.featureId ?? 'no feature id'}`
}

/** True when any field on a placement row has an error. */
export function hasPlacementError(errors: PlacementErrors): boolean {
  return hasPresentMessages([errors.placementTemplateId, errors.theme])
}

function knownPlacementRow(
  template: PlacementTemplateOption,
  active: { placement: LoyaltyPlacement; index: number } | undefined,
): PlacementListRow {
  return {
    rowKey: `template:${String(template.id)}`,
    type: template.type,
    placementTemplateId: template.id,
    name: template.name,
    featureId: template.featureId,
    themes: template.themes,
    activeIndex: active?.index ?? -1,
    activePlacement: active?.placement,
    unknown: false,
  }
}

function unknownPlacementRow(placement: LoyaltyPlacement, index: number): PlacementListRow {
  return {
    rowKey: `unknown:${String(placement.placementTemplateId)}`,
    type: 'unknown',
    placementTemplateId: placement.placementTemplateId,
    name: `Unknown placement ${String(placement.placementTemplateId)}`,
    featureId: null,
    themes: placement.theme.length > 0 ? [placement.theme] : [],
    activeIndex: index,
    activePlacement: placement,
    unknown: true,
  }
}

function upsertPlacement(placements: readonly LoyaltyPlacement[], nextPlacement: LoyaltyPlacement): LoyaltyPlacement[] {
  let replaced = false
  const next: LoyaltyPlacement[] = []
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
