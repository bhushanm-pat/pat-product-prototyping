import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ConfirmDialog,
  type ConfirmDialogTone,
} from '@/backoffice/retool/shared/ui/composites/ConfirmDialog/ConfirmDialog'

/**
 * Imperative confirm-dialog ergonomics. Call `ask({ message, title? })` and
 * await the user's choice; render `dialog` somewhere in your tree so the
 * modal has a mount point.
 *
 *   const { ask, dialog } = useConfirmDialog()
 *   const shell = useRetoolShell({ isDirty, confirm: ask })
 *   // later…
 *   return (<> <EditorChrome … /> {dialog} </>)
 *
 * Only one prompt is active at a time: calling `ask` while another prompt is
 * open resolves the previous prompt with `false` and opens a new one.
 */
export interface ConfirmDialogRequest {
  /** Body copy. Defaults to "You have unsaved changes. Leave anyway?". */
  message?: ReactNode
  /** Dialog title. Defaults to "Unsaved changes". */
  title?: string
  /** Primary button label. Defaults to "Discard changes". */
  confirmLabel?: string
  /** Cancel button label. Defaults to "Keep editing". */
  cancelLabel?: string
  /** Visual tone. Defaults to "warning". */
  tone?: ConfirmDialogTone
}

/** Result of `useConfirmDialog`. */
export interface ConfirmDialogController {
  /** Returns a promise that resolves true on confirm, false on cancel /
   *  backdrop / ESC. Accepts either a plain message string or a full request
   *  object for richer prompts. */
  ask: (req?: ConfirmDialogRequest | string) => Promise<boolean>
  /** The dialog JSX — render once inside the component tree. */
  dialog: ReactNode
}

const DEFAULTS: Required<Omit<ConfirmDialogRequest, 'message'>> & {
  message: ReactNode
} = {
  message: 'You have unsaved changes. Leave anyway?',
  title: 'Unsaved changes',
  confirmLabel: 'Discard changes',
  cancelLabel: 'Keep editing',
  tone: 'warning',
}

/** Hook variant of `ConfirmDialog` with imperative `ask()` API. */
export function useConfirmDialog(baseTestId: string = 'confirm-dialog'): ConfirmDialogController {
  const [req, setReq] = useState<ConfirmDialogRequest | null>(null)
  const resolverRef = useRef<((result: boolean) => void) | null>(null)

  const settle = useCallback((result: boolean) => {
    const resolver = resolverRef.current
    resolverRef.current = null
    setReq(null)
    if (resolver !== null) resolver(result)
  }, [])

  const ask = useCallback<ConfirmDialogController['ask']>((input) => {
    const next: ConfirmDialogRequest = typeof input === 'string' ? { message: input } : (input ?? {})
    // If a prompt is already open, resolve it with false and queue the new
    // one. Prevents silent cancellation from being missed by callers.
    if (resolverRef.current !== null) resolverRef.current(false)
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve
      setReq(next)
    })
  }, [])

  // Resolve any pending prompt with `false` when the consumer unmounts so
  // awaiters can never block a no-op promise. Without this an `await ask(...)`
  // inside a parent that unmounts mid-prompt would never settle, leaking the
  // dependent code path.
  useEffect(
    () => () => {
      const resolver = resolverRef.current
      resolverRef.current = null
      if (resolver !== null) resolver(false)
    },
    [],
  )

  const effective: Required<Omit<ConfirmDialogRequest, 'message'>> & {
    message: ReactNode
  } = useMemo(() => {
    if (req === null) return DEFAULTS
    return {
      message: req.message ?? DEFAULTS.message,
      title: req.title ?? DEFAULTS.title,
      confirmLabel: req.confirmLabel ?? DEFAULTS.confirmLabel,
      cancelLabel: req.cancelLabel ?? DEFAULTS.cancelLabel,
      tone: req.tone ?? DEFAULTS.tone,
    }
  }, [req])

  const dialog = (
    <ConfirmDialog
      open={req !== null}
      title={effective.title}
      confirmLabel={effective.confirmLabel}
      cancelLabel={effective.cancelLabel}
      tone={effective.tone}
      onConfirm={() => settle(true)}
      onCancel={() => settle(false)}
      data-testid={baseTestId}
    >
      {effective.message}
    </ConfirmDialog>
  )

  return { ask, dialog }
}
