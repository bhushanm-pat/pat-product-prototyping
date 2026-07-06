import { useCallback } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { fireRetoolEventAfterStateSync } from './eventSync'

/**
 * The three-event surface every editor shares.
 *
 *   back    → Retool handler: utils.openPage('<list-view>').
 *   save    → Retool handler: saveX.trigger({ onSuccess: () => utils.openPage('<list-view>') }).
 *   cancel  → Retool handler: utils.openPage('<list-view>').
 *
 * Event names are string literals so retool-ccl's build-time manifest scan
 * can pick them up. Feature code that needs additional events (publish,
 * archive, duplicate, …) should declare those with their own
 * `Retool.useEventCallback({ name: 'publish' })` call — do not try to
 * parameterise this hook.
 *
 * The optional `isDirty` predicate closes the silent-discard gap: Cancel /
 * Back with unsaved edits used to navigate away without confirmation,
 * discarding whatever the user had typed. When `opts.isDirty` returns true,
 * `back()` and `cancel()` show a native confirm before firing. Pass
 * `{ force: true }` to bypass the guard (e.g. inside the editor's own
 * "discard and leave" affordance, or from `save`'s onSuccess handler).
 *
 * See `docs/reports/editor-state-contract.md` § "Dirty abandon on cancel/back"
 * for the rationale and the follow-up to replace `window.confirm` with a
 * proper Dialog primitive.
 */
export interface RetoolShell {
  back: (opts?: { force?: boolean }) => void
  save: () => void
  cancel: (opts?: { force?: boolean }) => void
}

/** Optional configuration for `useRetoolShell`. */
export interface RetoolShellOptions {
  /** Predicate the shell queries at click time. When it returns true, the
   *  user is asked to confirm before the back/cancel event fires. Omit for
   *  the pre-contract behaviour (no guard). */
  isDirty?: () => boolean
  /** Override the confirm prompt. Default: "You have unsaved changes. Leave
   *  anyway?". */
  confirmMessage?: string
  /**
   * Optional replacement for `window.confirm`. Pair with `useConfirmDialog`
   * to swap the native prompt for the in-app ConfirmDialog modal. The
   * function may return a boolean directly (synchronous, like window.confirm)
   * or a `Promise<boolean>` — the shell awaits the result before firing the
   * underlying event. Default: `window.confirm`.
   */
  confirm?: (message: string) => boolean | Promise<boolean>
  /**
   * Optional hook called immediately before the Retool save event fires.
   * Use this to push the latest custom-component output state to Retool so the
   * external event handler reads the same payload the editor UI is showing.
   */
  beforeSave?: () => void
}

const DEFAULT_CONFIRM_MESSAGE = 'You have unsaved changes. Leave anyway?'

/**
 * Declare the standard back / save / cancel event surface for a custom
 * component. Each call registers a named event that the Retool app can wire
 * to a handler (query trigger, navigation, …). Pass `{ isDirty }` to guard
 * back/cancel against silent discard of unsaved edits.
 */
export function useRetoolShell(opts: RetoolShellOptions = {}): RetoolShell {
  const backEvt = Retool.useEventCallback({ name: 'back' })
  const saveEvt = Retool.useEventCallback({ name: 'save' })
  const cancelEvt = Retool.useEventCallback({ name: 'cancel' })

  const { isDirty, confirmMessage = DEFAULT_CONFIRM_MESSAGE, confirm, beforeSave } = opts

  // Guarded wrapper shared by back + cancel. `force: true` skips the prompt
  // — used by editor code that has already handled the dirty state (e.g.
  // post-save navigation). Without a predicate we fall through to the raw
  // event, preserving the pre-contract behaviour for every editor that
  // hasn't been migrated yet.
  //
  // `confirm` can be sync (window.confirm) or async (Modal-based). We normalize
  // via Promise.resolve so both branches fire the event in a microtask — the
  // sync path behaves identically to before.
  const wrap = useCallback(
    (evt: () => void) =>
      (callOpts?: { force?: boolean }): void => {
        if (callOpts?.force === true || isDirty === undefined || !isDirty()) {
          evt()
          return
        }
        const prompt = confirm ?? ((msg: string) => window.confirm(msg))
        const result = prompt(confirmMessage)
        if (typeof result === 'boolean') {
          if (result) evt()
          return
        }
        void result.then((ok) => {
          if (ok) evt()
        })
      },
    [isDirty, confirmMessage, confirm],
  )

  const back = useCallback((callOpts?: { force?: boolean }) => wrap(backEvt)(callOpts), [wrap, backEvt])
  const cancel = useCallback((callOpts?: { force?: boolean }) => wrap(cancelEvt)(callOpts), [wrap, cancelEvt])
  const save = useCallback(() => {
    beforeSave?.()
    fireRetoolEventAfterStateSync(saveEvt)
  }, [beforeSave, saveEvt])

  return { back, save, cancel }
}
