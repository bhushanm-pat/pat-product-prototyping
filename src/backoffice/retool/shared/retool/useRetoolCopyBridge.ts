import { useCallback } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { fireRetoolEventAfterStateSync } from './eventSync'

/**
 * React-facing view of the Retool copy bridge.
 *
 * React keeps `copyPayload` in sync with whatever string the user should copy
 * (typically the loaded record code), writes to the browser clipboard when
 * available, and still fires `copyCode` so host-level Retool wiring can observe
 * the same action.
 */
export interface RetoolCopyBridge {
  setCopyPayload: (v: string) => void
  onCopyCode: () => void
  copyText: (v: string) => void
}

/**
 * Declare the hidden `copyPayload` output + `copyCode` event callback.
 *
 * The prop name and event name are literal strings — retool-ccl's AST scan
 * picks them up at build time even though the call site now lives in a
 * shared hook. Consumers still call this hook from their own
 * `retoolBridge.ts` module (one hook per editor component) so each editor
 * owns its declaration.
 */
export function useRetoolCopyBridge(): RetoolCopyBridge {
  const [, setCopyPayload] = Retool.useStateString({
    name: 'copyPayload',
    label: 'Copy payload',
    description: 'Text the Copy button puts on the clipboard. Written before the copyCode event fires.',
    inspector: 'hidden',
    initialValue: '',
  })
  const onCopyCode = Retool.useEventCallback({ name: 'copyCode' })
  const copyText = useCallback(
    (v: string): void => {
      setCopyPayload(v)
      void navigator.clipboard?.writeText(v).catch(() => undefined)
      fireRetoolEventAfterStateSync(onCopyCode)
    },
    [onCopyCode, setCopyPayload],
  )
  return { setCopyPayload, onCopyCode, copyText }
}
