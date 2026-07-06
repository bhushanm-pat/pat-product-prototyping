import type { LoadStatus } from '@/backoffice/retool/shared/retool'
import type { FC, ReactNode } from 'react'
import { Banner } from '@/backoffice/retool/shared/ui/composites/Banner/Banner'
import { EditorErrorBoundary } from '@/backoffice/retool/shared/editor/EditorErrorBoundary/EditorErrorBoundary'
import { EditorLoadingShell } from '@/backoffice/retool/shared/editor/EditorLoadingShell/EditorLoadingShell'
import { EditorSurface } from '@/backoffice/retool/shared/editor/EditorSurface/EditorSurface'
import { EmbeddedHeader } from '@/backoffice/retool/shared/editor/EmbeddedHeader/EmbeddedHeader'

/**
 * Props for the 2026 editor chrome wrapper. Composes the top-down stack
 * every editor reassembles by hand:
 *
 *   EditorSurface
 *     ├─ EmbeddedHeader        (title + subtitle + back + header-right slot)
 *     ├─ EditorLoadingShell    (skeleton/error/not-found/loaded)
 *     │   ├─ save-error Banner (when saveError is set)
 *     │   └─ children          (EditorSection(s) + EditorFooter)
 *     └─ dialogs               (ConfirmDialog instances, rendered outside
 *                               the loading shell so they survive state
 *                               transitions)
 */
export interface EditorShellProps {
  /** Heading text shown in the EmbeddedHeader — usually the output of
   *  `editorTitle({ status, entityLabel, isEdit })`. */
  title: ReactNode
  /** Muted tail appended after the title (e.g. the record's name). */
  subtitle?: ReactNode
  /** Fires the Retool `back` event. */
  onBack: () => void
  /** Override the back-button label. Defaults to "Back". */
  backLabel?: string
  /** Right-aligned slot for chips / CodePill. Falls through to
   *  `EmbeddedHeader.right`. */
  headerRight?: ReactNode
  /** The discriminated load status from `useRetoolLoadState`. Drives which
   *  of the five views the shell renders (skeleton/error/not-found/loaded). */
  status: LoadStatus<unknown>
  /** Fires the Retool `retryLoad` event from the load-error view. */
  onRetry: () => void
  /** Copy shown in the loading state. Defaults to "Loading…". */
  loadingLabel?: string
  /** Copy shown in the not-found state. Defaults to "Not found". */
  notFoundLabel?: string
  /** Last save-error message. Null / empty hides the banner. */
  saveError?: string | null
  /** Dialog JSX (e.g. `useConfirmDialog().dialog`). Rendered at the top
   *  level so it escapes any stacking context. */
  dialogs?: ReactNode
  /** Optional reset hook for the inline error boundary's "Try again" button.
   *  Typically wired to the same callback as `onRetry` so a render crash
   *  recovers by re-running the load query. */
  onErrorReset?: () => void
  /** Editor body — EditorSection(s) followed by an EditorFooter. */
  children: ReactNode
  /** Root test id. */
  'data-testid': string
}

/**
 * EditorShell — the canonical chrome for 2026-era admin editors. Replaces
 * the per-editor `EditorSurface + EmbeddedHeader + EditorLoadingShell +
 * save-error Banner + dialogs` assembly with a single slotted primitive.
 *
 * Caller responsibilities:
 *
 *  - Provide `title` (compose with `editorTitle`), `onBack`, `status`,
 *    `onRetry`, and `data-testid`.
 *  - Render `<EditorSection>`s and an `<EditorFooter>` as `children`.
 *  - Pass any `ConfirmDialog` instances through `dialogs` so they mount
 *    even during the loading/error branches.
 *
 * Scoped to the current editor chrome.
 */
export const EditorShell: FC<EditorShellProps> = ({
  title,
  subtitle,
  onBack,
  backLabel,
  headerRight,
  status,
  onRetry,
  loadingLabel,
  notFoundLabel,
  saveError,
  dialogs,
  onErrorReset,
  children,
  'data-testid': testid,
}) => {
  const hasSaveError = saveError !== null && saveError !== undefined && saveError.length > 0
  return (
    <EditorSurface data-testid={testid}>
      <EmbeddedHeader
        data-testid='editor-header'
        title={title}
        subtitle={subtitle}
        onBack={onBack}
        backLabel={backLabel}
        right={headerRight}
      />
      <EditorLoadingShell
        status={status}
        onRetry={onRetry}
        onBack={onBack}
        loadingLabel={loadingLabel}
        notFoundLabel={notFoundLabel}
      >
        {hasSaveError && (
          <Banner tone='error' data-testid='editor-save-error'>
            Save failed — {saveError}
          </Banner>
        )}
        <EditorErrorBoundary onReset={onErrorReset ?? onRetry}>{children}</EditorErrorBoundary>
      </EditorLoadingShell>
      {dialogs}
    </EditorSurface>
  )
}
