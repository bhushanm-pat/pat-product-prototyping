export type ClipboardCopyResult = 'success' | 'unavailable' | 'failure'

const CLIPBOARD_COPY_TIMEOUT_MS = 1200

/** Copies text without assuming clipboard API availability in sandboxed demo/test contexts. */
export async function copyTextToClipboard(value: string): Promise<ClipboardCopyResult> {
  const clipboard = (navigator as { clipboard?: Clipboard }).clipboard
  if (clipboard === undefined || typeof clipboard.writeText !== 'function') return 'unavailable'

  const timeout = createClipboardCopyTimeout()

  try {
    const result = await Promise.race([clipboard.writeText(value).then(() => 'success' as const), timeout.promise])
    return result
  } catch {
    return 'failure'
  } finally {
    timeout.cancel()
  }
}

function createClipboardCopyTimeout(): { cancel: () => void; promise: Promise<'failure'> } {
  let timeoutId: ReturnType<typeof setTimeout>
  const promise = new Promise<'failure'>((resolve) => {
    timeoutId = setTimeout(() => {
      resolve('failure')
    }, CLIPBOARD_COPY_TIMEOUT_MS)
  })

  return {
    cancel: () => {
      clearTimeout(timeoutId)
    },
    promise,
  }
}
