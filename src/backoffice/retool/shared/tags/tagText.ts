/** Options for prod-compatible tag text normalization. */
export interface NormalizeTagTextOptions {
  /** Trim surrounding whitespace before converting spaces to hyphens. */
  trim?: boolean
  /** Optional maximum output length. */
  maxLength?: number
}

/** Normalize a free-form tag into the shared `[a-z0-9_-]` alphabet. */
export function normalizeTagText(raw: string, options: NormalizeTagTextOptions = {}): string {
  const source = options.trim === true ? raw.trim() : raw
  const normalized = source
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
  return options.maxLength === undefined ? normalized : normalized.slice(0, options.maxLength)
}

/** Deduplicate normalized tags while preserving first occurrence order. */
export function dedupeTags(tags: readonly string[]): string[] {
  return Array.from(new Set(tags))
}
