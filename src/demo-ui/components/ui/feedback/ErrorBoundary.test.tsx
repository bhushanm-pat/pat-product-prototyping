/**
 * ErrorBoundary Tests
 *
 * Verifies error catching, fallback rendering, and componentDidCatch logging.
 * Uses custom fallback prop to avoid ErrorPortal DOM issues in happy-dom.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from './ErrorBoundary'

/** Component that throws on render */
function ThrowingChild({ message }: { message: string }): React.JSX.Element {
  throw new Error(message)
}

/** Suppress React's noisy error boundary console output during tests */
let originalConsoleError: typeof console.error

beforeEach(() => {
  originalConsoleError = console.error
  console.error = vi.fn()
})

afterEach(() => {
  console.error = originalConsoleError
})

describe('ErrorBoundary', () => {
  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary fallback={<div>Fallback</div>}>
        <p>Safe content</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('Safe content')).toBeInTheDocument()
    expect(screen.queryByText('Fallback')).not.toBeInTheDocument()
  })

  it('catches render errors and shows fallback UI', () => {
    render(
      <ErrorBoundary fallback={<div>Something broke</div>}>
        <ThrowingChild message='Test explosion' />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Something broke')).toBeInTheDocument()
    expect(screen.queryByText('Safe content')).not.toBeInTheDocument()
  })

  it('calls componentDidCatch with error and component stack', () => {
    render(
      <ErrorBoundary fallback={<div>Crashed</div>}>
        <ThrowingChild message='logged error' />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Crashed')).toBeInTheDocument()

    // Verify componentDidCatch logged the error with correct message and a component stack
    const errorCall = vi.mocked(console.error).mock.calls.find((call) => call[0] === 'Uncaught error:')
    const loggedError = errorCall![1] as Error
    expect(loggedError.message).toBe('logged error')
    const errorInfo = errorCall![2] as { componentStack: string }
    expect(errorInfo.componentStack).toContain('ThrowingChild')
  })

  it('does not show fallback when children render successfully', () => {
    const { rerender } = render(
      <ErrorBoundary fallback={<div>Fallback</div>}>
        <p>Version 1</p>
      </ErrorBoundary>,
    )

    expect(screen.getByText('Version 1')).toBeInTheDocument()

    rerender(
      <ErrorBoundary fallback={<div>Fallback</div>}>
        <p>Version 2</p>
      </ErrorBoundary>,
    )

    expect(screen.getByText('Version 2')).toBeInTheDocument()
    expect(screen.queryByText('Fallback')).not.toBeInTheDocument()
  })

  it('isolates errors to the boundary — sibling content is unaffected', () => {
    render(
      <div>
        <p>Outside boundary</p>
        <ErrorBoundary fallback={<div>Caught</div>}>
          <ThrowingChild message='inner crash' />
        </ErrorBoundary>
      </div>,
    )

    expect(screen.getByText('Outside boundary')).toBeInTheDocument()
    expect(screen.getByText('Caught')).toBeInTheDocument()
  })
})
