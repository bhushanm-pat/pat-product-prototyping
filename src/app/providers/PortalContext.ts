/**
 * PortalContext - Context definition for the portal provider
 */

import { createContext } from 'react'

export interface PortalContextValue {
  /** The DOM element to use as the portal target */
  portalTarget: HTMLElement | null
  /** The scrollable container element for scroll-based interactions */
  scrollContainer: HTMLElement | null
}

export const PortalContext = createContext<PortalContextValue | null>(null)
