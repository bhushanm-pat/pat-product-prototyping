/**
 * ErrorPortal - Renders error UI outside the React tree
 *
 * Uses createPortal to render to #error-portal in index.html,
 * which is a sibling to #root. This allows error boundaries to
 * escape container constraints (overflow, containment, z-index).
 */

import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

interface ErrorPortalProps {
  children: ReactNode
}

/**
 * Get the error portal target element.
 * Falls back to document.body if #error-portal doesn't exist.
 */
function getErrorPortalTarget(): HTMLElement {
  return document.getElementById('error-portal') ?? document.body
}

/**
 * ErrorPortal Component
 *
 * Portals children to #error-portal element outside the React tree.
 * Used by ErrorBoundary and RouterErrorFallback to display errors
 * outside the PlayFame container constraints.
 */
export function ErrorPortal({ children }: ErrorPortalProps) {
  return createPortal(children, getErrorPortalTarget())
}
