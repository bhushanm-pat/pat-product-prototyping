export type SnapshotEntry<TItem> = [string, TItem]
export type ParseSnapshotEntry<TItem> = (entry: unknown) => SnapshotEntry<TItem> | null

/** Clones a registry map into the tuple-array shape stored in scenario snapshots. */
export function cloneRegistryEntries<TItem>(items: Map<string, TItem>): Array<SnapshotEntry<TItem>> {
  return structuredClone(Array.from(items.entries()))
}

/** Normalizes unknown persisted registry entries with a domain-specific entry parser. */
export function normalizeRegistryEntries<TItem>(
  value: unknown,
  parseEntry: ParseSnapshotEntry<TItem>,
): Array<SnapshotEntry<TItem>> {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    const normalizedEntry = parseEntry(entry)
    return normalizedEntry === null ? [] : [normalizedEntry]
  })
}

/** Checks that every unknown persisted registry entry satisfies its domain parser. */
export function hasOnlyValidRegistryEntries<TItem>(value: unknown, parseEntry: ParseSnapshotEntry<TItem>): boolean {
  return Array.isArray(value) && normalizeRegistryEntries(value, parseEntry).length === value.length
}

/** Converts normalized scenario entries back into the Map used by registry stores. */
export function registryEntriesToMap<TItem>(entries: ReadonlyArray<SnapshotEntry<TItem>>): Map<string, TItem> {
  return new Map(entries)
}
