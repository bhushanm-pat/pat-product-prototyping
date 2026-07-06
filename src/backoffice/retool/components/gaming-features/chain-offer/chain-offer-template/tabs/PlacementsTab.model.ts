import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { parsePositiveInt } from '@/backoffice/retool/shared/numeric'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import type {
  Placement,
  PlacementTheme,
  PlacementType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'

/** Row shape rendered in the Placements master list, one per catalog placement type. */
export interface PlacementListRow {
  typeId: number
  name: string
  code: string
  featureKey: string | null
  activeIndex: number
  activePlacement: Placement | undefined
  unknown: boolean
}

/** Build the master-list rows from catalog placement types plus active placements. */
export function buildPlacementRows(
  placementTypes: readonly PlacementType[],
  placements: readonly Placement[],
): PlacementListRow[] {
  const byType = new Map<number, { placement: Placement; index: number }>()
  placements.forEach((placement, index) => {
    if (placement.placementTypeId > 0 && !byType.has(placement.placementTypeId)) {
      byType.set(placement.placementTypeId, { placement, index })
    }
  })
  const known = placementTypes.map((type) =>
    toPlacementRow(type.id, type.name, type.code, type.feature_key ?? null, byType.get(type.id), false),
  )
  const knownIds = new Set(placementTypes.map((type) => type.id))
  const unknown = Array.from(byType.entries())
    .filter(([typeId]) => !knownIds.has(typeId))
    .map(([typeId, active]) =>
      toPlacementRow(typeId, `Unknown placement ${String(typeId)}`, String(typeId), null, active, true),
    )
  return [...known, ...unknown]
}

/** True when validation errors apply to this placement row. */
export function rowHasError(row: PlacementListRow, errors: ChainOfferTemplateErrors): boolean {
  if (row.activeIndex < 0) return false
  const error = errors.placementErrors.get(row.activeIndex)
  if (error === undefined) return false
  return hasPresentMessages([error.placementTypeId, error.placementTypeThemeId])
}

/** Theme select options for the active chain-offer placement. */
export function placementThemeOptions(themes: readonly PlacementTheme[]): SelectOption[] {
  return themes.map((theme) => ({
    value: String(theme.id),
    label: theme.name,
  }))
}

/** Hint text shown under the theme picker for inactive or empty placement types. */
export function themeHint(active: boolean, optionCount: number): string | undefined {
  if (!active) return 'Toggle the placement on before choosing a theme.'
  if (optionCount === 0) return 'No placement themes are defined.'
  return undefined
}

/** Parse a Select value into the nullable theme id expected by the DTO. */
export function parsePlacementThemeId(value: string): number | null {
  return parsePositiveInt(value)
}

/** Add or remove a placement from the chain offer template. */
export function togglePlacement(
  placements: readonly Placement[],
  placementTypeId: number,
  active: boolean,
): Placement[] {
  if (!active) {
    return placements.filter((placement) => placement.placementTypeId !== placementTypeId)
  }
  const existing = placements.find((placement) => placement.placementTypeId === placementTypeId)
  return upsertPlacement(placements, placementTypeId, existing?.placementTypeThemeId ?? null)
}

/** Replace an existing placement of the same type, or append a new one. */
export function upsertPlacement(
  placements: readonly Placement[],
  placementTypeId: number,
  placementTypeThemeId: number | null,
): Placement[] {
  let replaced = false
  const next: Placement[] = []
  placements.forEach((placement) => {
    if (placement.placementTypeId !== placementTypeId) {
      next.push(placement)
      return
    }
    if (!replaced) {
      next.push({ placementTypeId, placementTypeThemeId })
      replaced = true
    }
  })
  if (!replaced) next.push({ placementTypeId, placementTypeThemeId })
  return next
}

/** Detail-pane subtitle for one placement row. */
export function placementDetailSubtitle(row: PlacementListRow): string {
  return row.unknown ? `Placement type id ${String(row.typeId)}` : `${row.code} · ${row.featureKey ?? 'no feature key'}`
}

function toPlacementRow(
  typeId: number,
  name: string,
  code: string,
  featureKey: string | null,
  active: { placement: Placement; index: number } | undefined,
  unknown: boolean,
): PlacementListRow {
  return {
    typeId,
    name,
    code,
    featureKey,
    activeIndex: active?.index ?? -1,
    activePlacement: active?.placement,
    unknown,
  }
}
