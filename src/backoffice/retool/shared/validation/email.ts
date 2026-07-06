/**
 * Strict lowercase email pattern shared by account search validators. Mirrors
 * the prod Retool form's lowercase enforcement (`EmailField` / account-search RSX):
 *
 *   - lowercase only
 *   - rejects leading/trailing dot in the local part and consecutive `..`
 *   - allows `+`, `-`, `_`, `.` separators in the local part
 *   - host must be a dotted run of `[a-z0-9-]` plus a TLD ≥ 2 chars
 *
 * Use `isStrictLowercaseEmail(s)` instead of `.test(...)` at call sites so
 * the rule lives in one place.
 */
export const EMAIL_REGEX_STRICT = /^(?!.*\.\.)[a-z0-9]+([._+-][a-z0-9]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/

/** True iff `s` matches the strict lowercase email regex. */
export function isStrictLowercaseEmail(s: string): boolean {
  return EMAIL_REGEX_STRICT.test(s)
}
