import type { FC, ReactNode } from 'react'
import { ErrorBoundary } from '@/backoffice/retool/shared/ui/composites/ErrorBoundary/ErrorBoundary'

/** Props for EditorErrorBoundary. */
export interface EditorErrorBoundaryProps {
  /** Editor body to wrap. */
  children: ReactNode
  /** Optional reset callback — fires when the user clicks "Try again". */
  onReset?: () => void
}

/** Test-id constant exposed so the editor chrome (and tests) can grep for
 *  the canonical recovery card name. Mirrors the legacy testid this
 *  boundary used to own directly. */
const EDITOR_BOUNDARY_TESTID = 'editor-error-boundary'

/**
 * EditorErrorBoundary — thin wrapper around the generic
 * `<ErrorBoundary subject="Editor">` so editor chrome retains the
 * canonical `editor-error-boundary` testid + Editor-flavoured copy
 * without duplicating the recovery-card markup.
 *
 * Catches uncaught render-time errors in any editor subtree (tab body,
 * sections, footer) and renders an inline recovery card so the user can
 * keep working without remounting the whole custom component.
 */
export const EditorErrorBoundary: FC<EditorErrorBoundaryProps> = ({ children, onReset }) => (
  <ErrorBoundary subject='Editor' testId={EDITOR_BOUNDARY_TESTID} onReset={onReset}>
    {children}
  </ErrorBoundary>
)
