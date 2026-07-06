import { useRef } from 'react'
import { useConfirmDialog, type ConfirmDialogController } from './useConfirmDialog'
import { useRetoolShell, type RetoolShell } from './useRetoolShell'

/** Inputs for wiring a dirty-aware Retool editor shell. */
export interface DirtyEditorShellConfig {
  /** Current editor dirty flag. Read through a ref when back/cancel fires. */
  isDirty: boolean
  /** Prompt copy shown before abandoning dirty edits. */
  confirmMessage: string
  /** Syncs Retool output state immediately before the save event fires. */
  beforeSave: () => void
}

/** Dirty-aware shell surface shared by Retool editor state hooks. */
export interface DirtyEditorShell {
  /** Controller for the abandon-edits confirmation dialog. */
  leaveDialog: ConfirmDialogController
  /** Standard Retool back/save/cancel event shell with dirty-abandon guard. */
  shell: RetoolShell
}

/**
 * Builds the shared dirty-abandon Retool editor contract.
 *
 * @param config - Dirty shell configuration.
 * @param config.isDirty - Current dirty flag from the editor entity.
 * @param config.confirmMessage - Prompt copy shown before abandoning edits.
 * @param config.beforeSave - Output sync callback invoked before save.
 * @returns The leave confirmation dialog controller and Retool shell.
 *
 * @example
 * ```tsx
 * const { leaveDialog, shell } = useDirtyEditorShell({
 *   isDirty: entity.dirty,
 *   confirmMessage: 'Leave this editor? Your edits will be lost.',
 *   beforeSave: entity.syncOutputs,
 * })
 * ```
 */
export function useDirtyEditorShell({ isDirty, confirmMessage, beforeSave }: DirtyEditorShellConfig): DirtyEditorShell {
  const dirtyRef = useRef(isDirty)
  dirtyRef.current = isDirty

  const leaveDialog = useConfirmDialog('leave-dirty-dialog')
  const shell = useRetoolShell({
    isDirty: () => dirtyRef.current,
    confirmMessage,
    confirm: leaveDialog.ask,
    beforeSave,
  })

  return { leaveDialog, shell }
}
