import type { RetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import { useCallback, useEffect, type FC } from 'react'
import { Badge } from '@/backoffice/retool/shared/ui/primitives/Badge/Badge'
import { CodePill } from '@/backoffice/retool/shared/ui/composites/CodePill/CodePill'

/** Props for the <EditorHeaderChips> slot used in an editor's `headerRight`. */
export interface EditorHeaderChipsProps {
  /** True when the editor is bound to an existing record (`Editing` badge); false → `New` badge. */
  isEdit: boolean
  /** True when the form has unsaved edits — renders the orange `Unsaved` dot chip. */
  dirty: boolean
  /** Public identifier of the loaded record (UUID / code / slug). `null` hides the pill. */
  code: string | null
  /**
   * Retool host clipboard bridge (see ADR-0002). Editors that ever render a
   * non-null `code` call `useRetoolCopyBridge()` once in their
   * `retoolBridge.ts` and pass the result in; the component keeps
   * `copyPayload` in sync with `code` and uses `copyText(code)` on button
   * click so the payload update happens before the `copyCode` event fires.
   *
   * **Optional**: editors that always pass `code={null}` (the pill never
   * renders) MUST omit this prop. Constructing a `useRetoolCopyBridge()`
   * just to satisfy the type would declare a `copyCode` event the editor
   * never fires — surfaces as a wiring orphan in
   * `scripts/validate-retool-queries.mjs`.
   */
  copyBridge?: RetoolCopyBridge
  /**
   * Kebab-case prefix applied to the three chip testids
   * (`${prefix}-dirty-chip`, `${prefix}-mode-chip`, `${prefix}-code`).
   * Defaults to `editor-header`. Override per-editor so adjacent editors
   * mounted on the same page expose distinct testids.
   */
  testidPrefix?: string
}

/**
 * EditorHeaderChips — the canonical right slot of every editor's header.
 * Stacks (from left to right) an optional "Unsaved" warning dot, a neutral
 * "Editing"/"New" mode chip, and a `CodePill` showing the loaded record's
 * identifier with a working Copy button.
 *
 * Copy is delegated to the Retool host (see ADR-0002) because custom-
 * production Retool wiring may own clipboard writes. The caller
 * supplies the `copyBridge` from `useRetoolCopyBridge()` so the React
 * output prop / event names stay string literals (required by retool-ccl's
 * build-time scan).
 */
export const EditorHeaderChips: FC<EditorHeaderChipsProps> = ({
  isEdit,
  dirty,
  code,
  copyBridge,
  testidPrefix = 'editor-header',
}) => {
  /* Keep the host's `copyPayload` state in sync with the currently-loaded
   * code so the `copyCode` event handler reads a fresh value without racing
   * React's state-propagation tick. Skipped when no copyBridge is supplied
   * (editor never renders a code → no copy chip → no payload to sync). */
  useEffect(() => {
    copyBridge?.setCopyPayload(code ?? '')
  }, [code, copyBridge])
  const onCopy = useCallback(
    (value: string) => {
      copyBridge?.copyText(value)
    },
    [copyBridge],
  )
  const canCopy = code !== null && copyBridge !== undefined
  return (
    <>
      {dirty && (
        <Badge tone='warning' dot data-testid={`${testidPrefix}-dirty-chip`}>
          Unsaved
        </Badge>
      )}
      <Badge tone='neutral' data-testid={`${testidPrefix}-mode-chip`}>
        {isEdit ? 'Editing' : 'New'}
      </Badge>
      {canCopy && <CodePill label='code' value={code} onCopy={onCopy} data-testid={`${testidPrefix}-code`} />}
    </>
  )
}
