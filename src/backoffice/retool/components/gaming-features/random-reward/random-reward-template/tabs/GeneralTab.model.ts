import type {
  MiniGameTypeRow,
  PlacementTypeRow,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import { parsePositiveInt } from '@/backoffice/retool/shared/numeric'
import { dedupeTags, normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'

/** Dropdown option projected from a Retool mini-game catalog row. */
export interface MiniGameTypeOption {
  value: string
  label: string
}

/** Toggle-chip option projected from a Retool placement catalog row. */
export interface PlacementChipOption {
  key: string
  label: string
}

/** Project mini_game_types catalog rows into deduplicated dropdown options. */
export function buildMiniGameTypeOptions(rows: readonly MiniGameTypeRow[]): readonly MiniGameTypeOption[] {
  const seen = new Set<number>()
  const out: MiniGameTypeOption[] = []
  for (const row of rows) {
    if (seen.has(row.mini_game_type_id)) continue
    seen.add(row.mini_game_type_id)
    out.push({ value: String(row.mini_game_type_id), label: row.name })
  }
  return out
}

/** Parse one selected picker id back into a positive numeric DTO id. */
export function parsePositiveCatalogId(raw: string | undefined): number | null {
  return parsePositiveInt(raw)
}

/** Normalize a free-form template tag using the prod-compatible tag alphabet. */
export function normalizeTemplateTag(tag: string): string {
  return normalizeTagText(tag)
}

/** Deduplicate normalized template tags while preserving first occurrence order. */
export function dedupeTemplateTags(tags: readonly string[]): string[] {
  return dedupeTags(tags)
}

/** Project placement catalog rows into stable toggle-chip options. */
export function buildPlacementChipOptions(rows: readonly PlacementTypeRow[]): readonly PlacementChipOption[] {
  return rows.map((row) => ({
    key: String(row.placement_type_id),
    label: row.name,
  }))
}

/** Resolve which placement id changed between the previous and next selected-key arrays. */
export function getToggledPlacementTypeId(selectedKeys: readonly string[], nextKeys: readonly string[]): number | null {
  const beforeKeys = new Set(selectedKeys)
  const afterKeys = new Set(nextKeys)
  const toggledKey = nextKeys.find((key) => !beforeKeys.has(key)) ?? selectedKeys.find((key) => !afterKeys.has(key))
  return parsePositiveCatalogId(toggledKey)
}
