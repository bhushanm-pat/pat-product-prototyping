/** Selector factory for editor subtitles backed by a string-ish field. */
export function textFieldSubtitle<K extends string>(
  field: K,
): <T extends Record<K, string | null | undefined>>(value: T) => string | undefined {
  return (value) => {
    const subtitle = value[field]
    return subtitle !== null && subtitle !== undefined && subtitle.length > 0 ? subtitle : undefined
  }
}
