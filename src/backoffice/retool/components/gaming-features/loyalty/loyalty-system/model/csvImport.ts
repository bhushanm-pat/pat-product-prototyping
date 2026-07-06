/**
 * CSV import for loyalty levels — mirrors prod `importLoyaltyLevels.js`.
 *
 * Parses CSV pasted from Excel / Google Sheets, validates required columns
 * per system level_type, and emits typed `LoyaltyLevel[]`.
 *
 * Required columns by level_type (mirrors prod lib/importLoyaltyLevels.js:37-69):
 *
 *   numbered:   name, xpRequired, xpMultiplier
 *   named:      numbered + displayName, displayNameShort, iconUrlSm, iconUrlLg
 *   time_boxed: numbered + displayName, iconUrlSm, iconUrlLg,
 *               levelRetentionDays, xpAdvancement, frontendBuilderId, colorText
 *
 * Number parsing accepts comma OR dot (European Excel exports use comma):
 *   "1.5" → 1.5; "1,5" → 1.5; "1,000" → 1000 (thousand separator stripped).
 *
 * `xpRequired` MUST be strictly increasing row-by-row (no duplicates, no
 * decreases) — mirrors prod `validateStrictlyIncreasingXp`.
 *
 * `hasReward` accepts "TRUE"/"FALSE" (case-insensitive) or empty (= false);
 * numeric values throw to catch CSVs that lost type info.
 */

import { EMPTY_LEVEL, type LoyaltyLevel, type LoyaltyLevelType } from './types'

const REQUIRED_BY_TYPE: Record<LoyaltyLevelType, readonly string[]> = {
  numbered: ['name', 'xpRequired', 'xpMultiplier'],
  named: ['name', 'xpRequired', 'xpMultiplier', 'displayName', 'displayNameShort', 'iconUrlSm', 'iconUrlLg'],
  time_boxed: [
    'name',
    'xpRequired',
    'xpMultiplier',
    'displayName',
    'iconUrlSm',
    'iconUrlLg',
    'levelRetentionDays',
    'xpAdvancement',
    'frontendBuilderId',
    'colorText',
  ],
}

/** Parse a comma-or-dot decimal value. */
export function parseNumberString(val: string): number {
  return Number(val.replace(/,/g, '.'))
}

/**
 * Parse `xpRequired` permissively — strips quotes/spaces and handles
 * "1.000" / "1,000" thousand separators (mirrors prod parseNumberForXpRequiredString).
 */
export function parseNumberForXpRequiredString(val: string): number {
  const cleaned = val
    .trim()
    .replace(/["'\s]/g, '')
    .replace(/(?<=\d)[.,](?=\d{3}\b)/g, '')
  return Number(cleaned)
}

/**
 * Parse a single CSV line into trimmed cell values, honoring double-quoted
 * cells that may contain commas. Returns empty array for an empty line.
 */
export function parseCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i += 1
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cur += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out.map((c) => c.trim())
}

/** Parse the entire CSV text into header + rows. */
export function parseCsv(text: string): { header: string[]; rows: string[][] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0)
  if (lines.length === 0) return { header: [], rows: [] }
  const header = parseCsvLine(lines[0] ?? '')
  const rows = lines.slice(1).map(parseCsvLine)
  return { header, rows }
}

/** Convert a parsed CSV row to a `Record<column, value>` aligned to header. */
function rowToRecord(header: readonly string[], row: readonly string[]): Record<string, string> {
  const r: Record<string, string> = {}
  header.forEach((col, i) => {
    r[col] = row[i] ?? ''
  })
  return r
}

/** Parse `hasReward` cell as TRUE/FALSE/empty; throws on numeric/garbage values. */
function parseHasReward(raw: string | undefined): boolean {
  if (raw === undefined || raw === null) return false
  const upper = raw.trim().toUpperCase()
  if (upper.length === 0 || upper === 'FALSE') return false
  if (upper === 'TRUE') return true
  throw new Error(`hasReward must be TRUE or FALSE (case-insensitive), got: "${raw}"`)
}

/** Build a typed `LoyaltyLevel` from a single CSV row record at the given rank. */
function recordToLevel(rec: Record<string, string>, levelType: LoyaltyLevelType, rank: number): LoyaltyLevel {
  const xpRequired = parseNumberForXpRequiredString(rec.xpRequired ?? '')
  const xpMultiplier = parseNumberString(rec.xpMultiplier ?? '')
  const base: LoyaltyLevel = {
    ...EMPTY_LEVEL,
    internalName: rec.name ?? '',
    displayName: rec.displayName ?? '',
    displayNameShort:
      rec.displayNameShort !== undefined && rec.displayNameShort.length > 0 ? rec.displayNameShort : null,
    type: `${levelType}_level`,
    rank,
    xpRequired,
    xpMultiplier,
    iconUrlSm: rec.iconUrlSm !== undefined && rec.iconUrlSm.length > 0 ? rec.iconUrlSm : null,
    iconUrlLg: rec.iconUrlLg !== undefined && rec.iconUrlLg.length > 0 ? rec.iconUrlLg : null,
    hasReward: parseHasReward(rec.hasReward),
  }
  if (levelType === 'time_boxed') {
    base.levelRetentionDays = parseNumberString(rec.levelRetentionDays ?? '')
    base.xpAdvancement = parseNumberForXpRequiredString(rec.xpAdvancement ?? '')
    base.frontendBuilderId =
      rec.frontendBuilderId !== undefined && rec.frontendBuilderId.length > 0 ? rec.frontendBuilderId : null
    base.colorText = rec.colorText !== undefined && rec.colorText.length > 0 ? rec.colorText : null
  }
  return base
}

/**
 * Validate that the parsed CSV header carries every required column for the
 * given system level_type. Throws on any missing column.
 */
function validateRequiredColumns(header: readonly string[], levelType: LoyaltyLevelType): void {
  const required = REQUIRED_BY_TYPE[levelType]
  for (const col of required) {
    if (!header.includes(col)) {
      throw new Error(`${col} column is missing`)
    }
  }
}

/** Validate strictly-increasing `xpRequired` row-by-row. */
function validateStrictlyIncreasingXp(levels: readonly LoyaltyLevel[]): void {
  let prev = -Infinity
  const errors: string[] = []
  for (let i = 0; i < levels.length; i += 1) {
    const level = levels[i]
    if (level === undefined) continue
    const xp = level.xpRequired
    if (i > 0 && !(xp > prev)) {
      errors.push(
        `row ${String(i + 1)} (name="${level.internalName}"): xpRequired=${String(xp)} must be > previous (${String(prev)})`,
      )
    }
    prev = xp
  }
  if (errors.length > 0) {
    throw new Error(`xpRequired must be strictly increasing by row; ${errors.join('; ')}`)
  }
}

/**
 * Parse a CSV-formatted level list. Returns the typed level array on success,
 * throws an `Error` whose message is shown to the user on failure (matches
 * prod `importLoyaltyLevels.js` error semantics).
 */
export function parseLevelsCsv(text: string, levelType: LoyaltyLevelType): LoyaltyLevel[] {
  const { header, rows } = parseCsv(text)
  if (header.length === 0) {
    throw new Error('CSV is empty.')
  }
  if (rows.length === 0) {
    throw new Error('No data rows found in CSV.')
  }
  validateRequiredColumns(header, levelType)
  const levels = rows.map((row, i) => recordToLevel(rowToRecord(header, row), levelType, i + 1))
  validateStrictlyIncreasingXp(levels)
  return levels
}

/** Build the per-level-type CSV header line shown as a placeholder. */
export function csvHeaderFor(levelType: LoyaltyLevelType): string {
  return REQUIRED_BY_TYPE[levelType].join(',')
}
