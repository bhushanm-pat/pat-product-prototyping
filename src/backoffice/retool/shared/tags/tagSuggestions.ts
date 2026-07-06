import { isRecord, readNullableString } from '@/backoffice/retool/shared/retool'

/** Coerce prod GetTagsDictionaryQuery rows into sorted TagEditor suggestions. */
export function coerceTagSuggestions(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) return []
  const tags = new Set<string>()
  for (const row of raw) {
    if (!isRecord(row)) continue
    const tag = readNullableString(row['name'])
    if (tag !== null) tags.add(tag)
  }
  return Array.from(tags).sort((a, b) => a.localeCompare(b))
}
