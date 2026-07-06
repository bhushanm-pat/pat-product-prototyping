/** Diagnostic emitted when Retool query rows are dropped during coercion. */
export interface CoercionDropDiagnostic {
  source: string
  dropped: number
  total: number
}

/** Callback shape for callers that want to observe dropped query rows. */
export type CoercionDropReporter = (diagnostic: CoercionDropDiagnostic) => void

/**
 * Emit a browser-visible diagnostic for dropped Retool query rows.
 *
 * In development the function ALSO writes a `console.warn` so silently
 * dropped rows surface in the browser console — otherwise a malformed row
 * (e.g. a SQL column rename that misses a coerce update) disappears with
 * no signal. Production builds dispatch the CustomEvent only, so any
 * registered listener can collect drops without spamming end-user
 * consoles.
 */
export function reportCoercionDrops(diagnostic: CoercionDropDiagnostic): void {
  if (diagnostic.dropped === 0) return
  if (typeof globalThis.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
    globalThis.dispatchEvent(
      new CustomEvent<CoercionDropDiagnostic>('retool:coercion-drop', {
        detail: diagnostic,
      }),
    )
  }
  if (isDev() && typeof console !== 'undefined') {
    console.warn(
      `[coercion] dropped ${String(diagnostic.dropped)}/${String(diagnostic.total)} row(s) in ${diagnostic.source}`,
    )
  }
}

/** True when the bundle is running under Vite dev or Vitest. */
function isDev(): boolean {
  return import.meta.env.DEV === true
}
