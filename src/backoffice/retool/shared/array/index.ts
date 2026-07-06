/**
 * Tiny pure array helpers shared across feature editors. Pure TypeScript;
 * no React, no Retool SDK. Promoted from loyalty-system/helpers because
 * chain-offer-template, random-reward-prize-table, and several other
 * editors duplicate the same shapes.
 */

/**
 * Move the item at `index` by `delta` slots. Out-of-range moves and
 * out-of-range source indexes return a copy of the input unchanged.
 */
export function reorder<T>(list: readonly T[], index: number, delta: number): T[] {
  const next = [...list]
  const target = index + delta
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) {
    return next
  }
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item as T)
  return next
}

/** Remove the item at `index`. Out-of-range or negative index returns a copy. */
export function removeAt<T>(list: readonly T[], index: number): T[] {
  const next = [...list]
  if (index < 0 || index >= next.length) return next
  next.splice(index, 1)
  return next
}

/** Patch the item at `index`, leaving every other item untouched. */
export function updateAt<T extends object>(list: readonly T[], index: number, patch: Partial<T>): T[] {
  return list.map((row, i) => (i === index ? { ...row, ...patch } : row))
}

/**
 * Apply a coercer to each row and drop any entry that returned `null`.
 *
 * Idiomatic use: collapse the
 * `rawRows.map(coerce).filter((r): r is T => r !== null)` boilerplate
 * that every Retool list-page bridge repeats. Caller passes a coercer
 * that returns `T | null` per row; this helper handles the type-narrowed
 * filter.
 */
export function coerceRows<T>(rows: readonly unknown[], coerce: (raw: unknown) => T | null): T[] {
  return rows.map(coerce).filter((row): row is T => row !== null)
}

/**
 * Collect the union of property keys across every row, preserving the
 * order of first sighting. Useful for free-form Retool-row tables where
 * the column set is the union of every row's `Object.keys(...)`.
 *
 * `rows[0]` keys appear first (in their declaration order), then any
 * keys introduced by `rows[1]` not already in the set, and so on.
 */
export function collectFirstSeenKeys(rows: readonly Readonly<Record<string, unknown>>[]): readonly string[] {
  const seen = new Set<string>()
  for (const row of rows) {
    for (const key of Object.keys(row)) seen.add(key)
  }
  return [...seen]
}
