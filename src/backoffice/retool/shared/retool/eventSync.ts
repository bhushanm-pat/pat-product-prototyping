/**
 * Retool reads custom-component output state from the host frame when an event
 * handler starts. When React writes hidden outputs and fires the event in the
 * same call stack, handlers can see stale output values. Deferring two browser
 * tasks gives React and the Retool bridge time to publish hidden outputs first.
 */
export function fireRetoolEventAfterStateSync(event: () => void): void {
  window.setTimeout(() => window.setTimeout(event, 0), 0)
}
