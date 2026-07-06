/** Default tag normalizer: trim surrounding whitespace. */
export const DEFAULT_TAG_NORMALIZE = (draft: string): string => draft.trim()

/** Default number of chips shown before the overflow control appears. */
export const DEFAULT_MAX_COLLAPSED_TAGS = 8

/** Maximum number of normalized suggestion chips shown for one draft. */
export const TAG_SUGGESTION_LIMIT = 6

/** Stable empty suggestion list for callers that do not provide known tags. */
export const EMPTY_TAG_SUGGESTIONS: readonly string[] = []

export interface AppendTagsResult {
  tags: string[]
  added: number
  duplicates: number
  rejected: number
}

/** Return the visible subset for collapsed tag lists. */
export function visibleTags(tags: readonly string[], expanded: boolean, maxCollapsedTags: number): readonly string[] {
  if (expanded) return tags
  return tags.slice(0, Math.max(0, maxCollapsedTags))
}

/** Append normalized draft tags while preserving current tag order. */
export function appendTags(
  current: readonly string[],
  draft: string,
  normalize: (draft: string) => string,
  splitOnComma: boolean,
): AppendTagsResult {
  const existing = new Set(current)
  const tags = [...current]
  let added = 0
  let duplicates = 0
  let rejected = 0
  for (const raw of splitDraft(draft, splitOnComma)) {
    const tag = normalize(raw)
    if (tag.length === 0) {
      rejected += 1
    } else if (existing.has(tag)) {
      duplicates += 1
    } else {
      existing.add(tag)
      tags.push(tag)
      added += 1
    }
  }
  return { tags, added, duplicates, rejected }
}

/** Build concise assistive feedback for add attempts. */
export function statusMessage(result: Pick<AppendTagsResult, 'added' | 'duplicates' | 'rejected'>): string {
  if (result.added > 0) return `${String(result.added)} tag added.`
  if (result.duplicates > 0) return 'Tag already exists.'
  if (result.rejected > 0) return 'No valid tag to add.'
  return ''
}

/** Return whether pasted text should be committed as a comma/newline batch. */
export function shouldBatchPaste(text: string, splitOnComma: boolean): boolean {
  return splitOnComma && /[,\n]/.test(text)
}

/** Filter and normalize suggestions for the current draft. */
export function selectTagSuggestions(
  value: readonly string[],
  suggestions: readonly string[],
  draft: string,
  normalize: (draft: string) => string,
  limit: number = TAG_SUGGESTION_LIMIT,
): readonly string[] {
  const query = normalize(draft)
  if (query.length === 0) return []
  const used = new Set(value)
  const seen = new Set<string>()
  return suggestions
    .map((s) => normalize(s))
    .filter((s) => {
      const keep = s.length > 0 && s.includes(query) && !used.has(s) && !seen.has(s)
      if (keep) seen.add(s)
      return keep
    })
    .slice(0, limit)
}

/** Split user input into candidate tags. */
function splitDraft(draft: string, splitOnComma: boolean): readonly string[] {
  if (!splitOnComma) return [draft]
  return draft.split(/[,\n]/)
}
