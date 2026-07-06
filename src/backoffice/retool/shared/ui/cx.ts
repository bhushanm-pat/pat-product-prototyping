/**
 * Tiny className composer. Drops empty / `false` / `null` / `undefined`
 * arguments and joins the rest with a single space — replaces the four
 * ad-hoc patterns used across the UI layer (string concat, array.join,
 * template literal, filter(Boolean).join).
 *
 * Idiomatic use:
 *   className={cx(styles.root, isActive && styles.active, error && styles.error)}
 *
 * No new runtime dependency — mirrors the public surface of `clsx` for
 * the boolean-and pattern used in this codebase.
 */
export function cx(...parts: readonly (string | false | null | undefined)[]): string {
  let out = ''
  for (const p of parts) {
    if (typeof p !== 'string') continue
    if (p.length === 0) continue
    out = out.length === 0 ? p : `${out} ${p}`
  }
  return out
}
