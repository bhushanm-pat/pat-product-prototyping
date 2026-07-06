/**
 * ErrorBoundary - Catches React errors and displays fallback UI
 *
 * Renders error UI via portal to #error-portal (outside React tree)
 * to escape container constraints like overflow:hidden and CSS containment.
 */

import { Component, ErrorInfo, ReactNode } from 'react'
import { ErrorPortal } from './ErrorPortal'
import { ErrorDisplay } from './ErrorDisplay'
import { logger } from '@/shared/logger'

interface Props {
  children?: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

/**
 * ErrorBoundary Component
 *
 * Wraps children and catches any errors during rendering.
 * Displays error UI via portal to ensure visibility regardless of
 * parent container CSS constraints.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback != null) {
        return this.props.fallback
      }

      return (
        <ErrorPortal>
          <ErrorDisplay details={this.state.error?.message} />
        </ErrorPortal>
      )
    }

    return this.props.children
  }
}
