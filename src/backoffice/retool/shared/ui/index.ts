/**
 * Public API of the design system.
 *
 * Two layers — import from here, never reach into the bucket folders
 * directly:
 *
 *   - `primitives/` — raw HTML wrappers. The only place the codebase may
 *     render `<button>`, `<input>`, `<select>`, `<textarea>` (see
 *     `eslint-rules/portability-rules.js` → `no-raw-form-controls`).
 *   - `composites/` — built from primitives. No Retool SDK dependency.
 *
 * Editor chrome (`EditorShell`, `EditorLoadingShell`, `EmbeddedHeader`, …)
 * lives in `@/backoffice/retool/shared/editor` because it knows about `LoadStatus`,
 * `RetoolCopyBridge`, and other Retool-side concepts. Picker widgets
 * (`GamePicker`, `RewardPicker`) live in `@/backoffice/retool/shared/pickers`.
 */
export { cx } from './cx'
export * from './primitives'
export * from './composites'
