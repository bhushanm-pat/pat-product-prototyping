/**
 * usePortalContext - Hooks for accessing the portal context
 *
 * Provides hooks for accessing portal targets and scroll containers
 * used for rendering modals inside the PlayFame container.
 */

import { use } from 'react'
import { PortalContext } from './PortalContext'

/**
 * Hook to access the portal target element.
 * Falls back to document.body if used outside of PortalProvider.
 */
export function usePortalTarget(): HTMLElement {
  const context = use(PortalContext)
  return context?.portalTarget ?? document.body
}

/**
 * Hook to access the scroll container element.
 * Falls back to window-based scrolling if used outside of PortalProvider.
 */
export function useScrollContainer(): HTMLElement | null {
  const context = use(PortalContext)
  return context?.scrollContainer ?? null
}
