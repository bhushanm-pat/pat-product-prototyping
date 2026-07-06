/**
 * Pure helpers shared by every domain picker.
 *
 * No React imports, no Retool imports — this module stays pure so the
 * reducer + table code can call into it freely without effect concerns.
 */

import type { SelectionAvailability } from './types'

/** Page index (0-based) corresponding to a given offset/limit. */
export function pageFromOffset(offset: number, limit: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(limit) || limit <= 0) {
    return 0
  }
  return Math.max(0, Math.floor(offset / limit))
}

/** Clamp a page index to a valid range given the current total. */
export function clampPage(page: number, limit: number, totalCount: number): number {
  if (
    !Number.isFinite(page) ||
    !Number.isFinite(limit) ||
    !Number.isFinite(totalCount) ||
    limit <= 0 ||
    totalCount <= 0
  ) {
    return 0
  }
  const lastPage = Math.max(0, Math.ceil(totalCount / limit) - 1)
  if (page < 0) return 0
  if (page > lastPage) return lastPage
  return page
}

/** Alternating highlight segment — one entry per match/non-match run. */
export interface HighlightSegment {
  text: string
  match: boolean
}

/** Split `text` into alternating match / non-match segments around `q`. */
export function highlight(text: string, q: string): HighlightSegment[] {
  if (q.length === 0 || text.length === 0) return [{ text, match: false }]
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const segments: HighlightSegment[] = []
  let i = 0
  while (i < text.length) {
    const hit = lower.indexOf(needle, i)
    if (hit < 0) {
      segments.push({ text: text.slice(i), match: false })
      break
    }
    if (hit > i) segments.push({ text: text.slice(i, hit), match: false })
    segments.push({ text: text.slice(hit, hit + needle.length), match: true })
    i = hit + needle.length
  }
  return segments
}

/** Count added/removed codes between `initial` and `staged`. */
export function computeDirtyCounts(
  initial: readonly string[],
  staged: readonly string[],
): { added: number; removed: number } {
  const initialSet = new Set(initial)
  const stagedSet = new Set(staged)
  let added = 0
  let removed = 0
  for (const code of staged) if (!initialSet.has(code)) added += 1
  for (const code of initial) if (!stagedSet.has(code)) removed += 1
  return { added, removed }
}

/**
 * Build a domain-specific `availabilityOf` that resolves a code to the
 * `SelectionAvailability` discriminated union. The option type must carry
 * an `isAvailable: boolean` field — every paginated catalog hydration row
 * in this project does, and the generic bridge coerces it at the boundary.
 *
 * Order of precedence:
 *   1. Known & available     → `{ kind: 'available', option }`
 *   2. Known & not available → `{ kind: 'unavailable', option }`
 *   3. Hydration completed and code was missing → `{ kind: 'unknown', code }`
 *   4. Hydration still pending → `{ kind: 'loading', code }`
 */
export function makeAvailabilityOf<T extends { isAvailable: boolean }>(): (
  code: string,
  knownByCode: ReadonlyMap<string, T>,
  hydratedCodes: ReadonlySet<string>,
  isHydrating: boolean,
) => SelectionAvailability<T> {
  return (code, knownByCode, hydratedCodes, isHydrating) => {
    const known = knownByCode.get(code)
    if (known !== undefined) {
      return known.isAvailable ? { kind: 'available', option: known } : { kind: 'unavailable', option: known }
    }
    if (hydratedCodes.has(code)) return { kind: 'unknown', code }
    if (isHydrating) return { kind: 'loading', code }
    return { kind: 'unknown', code }
  }
}

/** Primary picker label fallback used by code-keyed catalog rows. */
export function nameOrCode<T extends { name: string; code: string }>(option: T): string {
  return option.name.length > 0 ? option.name : option.code
}

/** Join non-empty picker metadata parts, dropping empty id markers like '#'. */
export function compactMetaLine(parts: readonly string[], separator = ' · '): string {
  return parts.filter((part) => part.length > 0 && part !== '#').join(separator)
}

/** Return a finite picker selection cap, or null for uncapped pickers. */
export function finitePickerMax(max: number | undefined): number | null {
  return max !== undefined && Number.isFinite(max) ? max : null
}

/** Configuration for `makeBuildSummary` — bound once per domain picker. */
export interface SummaryConfig<T> {
  /** Extract the display label for a single option — e.g. `(o) => o.name`. */
  getLabel: (option: T) => string
  /** Singular noun shown in the multi-select summary — e.g. `'game'`. */
  nounSingular: string
  /** Plural noun — e.g. `'games'`. */
  nounPlural: string
}

/**
 * Build a domain-specific `buildSummary(selected, knownByCode, max)` that
 * produces the trigger-button label.
 *
 * Branches:
 *   - `selected.length === 0` → `''`.
 *   - `max === 1` (single-select) → `'<label> (<code>)'` when the first
 *     code is known, otherwise the raw code; `''` when the first code is
 *     an empty string (reset race).
 *   - `max > 1` (multi-select) → `'N nouns · first, second +rest'`, with
 *     plural-aware noun and truncated labels.
 */
export function makeBuildSummary<T>(
  config: SummaryConfig<T>,
): (selected: readonly string[], knownByCode: ReadonlyMap<string, T>, max: number) => string {
  const { getLabel, nounSingular, nounPlural } = config
  return (selected, knownByCode, max) => {
    if (selected.length === 0) return ''
    if (max === 1) {
      const first = selected[0] ?? ''
      if (first.length === 0) return ''
      const known = knownByCode.get(first)
      return known !== undefined ? `${getLabel(known)} (${first})` : first
    }
    const labels = selected
      .slice(0, 2)
      .map((c) => knownByCode.get(c))
      .map((known, i) => (known !== undefined ? getLabel(known) : (selected[i] ?? '')))
    const rest = selected.length - labels.length
    const noun = selected.length === 1 ? nounSingular : nounPlural
    const base = `${String(selected.length)} ${noun}`
    if (labels.length === 0) return base
    const tail = rest > 0 ? ` +${String(rest)}` : ''
    return `${base} · ${labels.join(', ')}${tail}`
  }
}
