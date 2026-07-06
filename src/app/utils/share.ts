function isShareAbortError(error: unknown): boolean {
  if (error instanceof DOMException) return error.name === 'AbortError'
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
}

/** Uses Web Share when available and falls back for non-cancel failures. */
export function shareOrFallback(data: ShareData, fallback: () => void, navigatorRef: Navigator = navigator): void {
  if ('share' in navigatorRef && typeof navigatorRef.share === 'function') {
    void navigatorRef.share(data).catch((error: unknown) => {
      if (!isShareAbortError(error)) fallback()
    })
    return
  }

  fallback()
}
