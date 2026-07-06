import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Banner } from '@/backoffice/retool/shared/ui/composites/Banner/Banner'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Card } from '@/backoffice/retool/shared/ui/primitives/Card/Card'
import styles from './ErrorBoundary.module.css'

/** Props for the generic render-error boundary. */
export interface ErrorBoundaryProps {
  /** Subtree to wrap. The boundary swaps in a recovery card when any
   *  descendant throws during render or in a render-time effect path. */
  children: ReactNode
  /** Optional reset callback fired when the user clicks "Try again". The
   *  boundary always clears its captured error so children re-mount. Use
   *  to refire load queries, reset entity state, etc. */
  onReset?: () => void
  /** Subject noun rendered into "{subject} crashed — {message}". Defaults
   *  to "Component". Editor chrome passes `"Editor"`; list chrome passes
   *  `"List"`. */
  subject?: string
  /** Root testid. Defaults to `"render-error-boundary"`. The retry button
   *  uses `${testid}-retry`; the banner uses `${testid}-banner`. */
  testId?: string
}

/** Captured-error state used by the boundary to switch between children
 *  and the recovery card. */
interface ErrorBoundaryState {
  error: Error | null
}

const DEFAULT_SUBJECT = 'Component'
const DEFAULT_TESTID = 'render-error-boundary'

/**
 * Generic render-error boundary. Catches uncaught render-time errors in
 * any subtree and renders an inline recovery card so the user can recover
 * without remounting the parent surface. Without this, a thrown error crashes the
 * whole component tree to a blank document with no Retool-visible
 * recovery affordance.
 *
 * Class component because React's error-boundary API has no functional
 * form. Pair with `<EditorChrome>` (already does) or `<ListShell>` (also
 * does) to give every editor-grade page a recovery hatch by default.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  /** React lifecycle: capture any thrown error into state so render
   *  switches to the recovery UI. */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  /**
   * React lifecycle: log the error + component stack so the parent-window
   * DevTools console carries the diagnostic
   * information a developer needs. Without this, the recovery card hides
   * the stack from the only available log surface.
   *
   * We deliberately go through `console.error` rather than a custom
   * reporter — local mocks do not wire a remote
   * authenticated transport to ship logs to. Override `onReset` if a
   * caller wants to capture the error elsewhere.
   */
  componentDidCatch(error: Error, info: ErrorInfo): void {
    const subject = this.props.subject ?? DEFAULT_SUBJECT
    console.error(`[ErrorBoundary:${subject}]`, error, info.componentStack ?? '')
  }

  private handleRetry = (): void => {
    this.setState({ error: null })
    this.props.onReset?.()
  }

  /** Render children when healthy; render the inline recovery card otherwise. */
  render(): ReactNode {
    if (this.state.error === null) return this.props.children
    const subject = this.props.subject ?? DEFAULT_SUBJECT
    const testid = this.props.testId ?? DEFAULT_TESTID
    const message =
      this.state.error.message.length > 0
        ? this.state.error.message
        : `Something went wrong rendering the ${subject.toLowerCase()}.`
    return (
      <Card data-testid={testid}>
        <Banner tone='error' data-testid={`${testid}-banner`}>
          {`${subject} crashed — ${message}`}
        </Banner>
        <div className={styles.actionsRow}>
          <Button data-testid={`${testid}-retry`} variant='primary' onClick={this.handleRetry}>
            Try again
          </Button>
        </div>
      </Card>
    )
  }
}
