export interface ClipboardWriter {
  writeText: (text: string) => Promise<void>
}

function getNavigatorClipboard(): ClipboardWriter | undefined {
  return typeof navigator === 'undefined' ? undefined : navigator.clipboard
}

/**
 * Writes text to the Clipboard API when available.
 */
export async function writeClipboardText(
  text: string,
  clipboard: ClipboardWriter | undefined = getNavigatorClipboard(),
): Promise<boolean> {
  if (!clipboard) return false

  try {
    await clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
