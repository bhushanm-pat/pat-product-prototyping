/**
 * PortalProvider - Provides an isolated portal target for PlayFame modals
 *
 * This context allows modals/dialogs to render inside the PlayFame container
 * rather than escaping to document.body. This creates proper containment so
 * that clicks on the demo UI don't trigger modal backdrop click handlers.
 */

import { useRef, useState, useEffect, useMemo, type ReactNode } from 'react'
import { useSidebarOpen } from '@/app/stores/core/useUIStore'
import { cn } from '@/app/utils/cn'
import { PortalContext } from './PortalContext'

interface PortalProviderProps {
  children: ReactNode
}

/**
 * PortalProvider Component
 *
 * Creates an isolated portal target inside the PlayFame container.
 * All modals/dialogs using usePortalTarget() will render into this container
 * instead of document.body, enabling proper CSS containment.
 */
export function PortalProvider({ children }: PortalProviderProps) {
  const portalRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const isSidebarOpen = useSidebarOpen()
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null)
  const [scrollContainer, setScrollContainer] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (portalRef.current) {
      setPortalTarget(portalRef.current)
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      setScrollContainer(scrollRef.current)
    }
  }, [])

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({ portalTarget, scrollContainer }), [portalTarget, scrollContainer])

  return (
    <PortalContext value={contextValue}>
      {/* Scrollable content container */}
      <div
        ref={scrollRef}
        className={cn(
          'app-scroll-container w-full h-full overflow-x-hidden overscroll-contain scrollbar-hide',
          isSidebarOpen ? 'overflow-y-hidden' : 'overflow-y-auto',
        )}
        data-app-scroll
        data-sidebar-open={isSidebarOpen ? 'true' : 'false'}
        data-testid='app-scroll-container'
      >
        {children}
      </div>

      {/* Portal target for modals - must be outside scroll container to avoid scroll issues */}
      <div
        ref={portalRef}
        className='app-portal-target absolute inset-0 pointer-events-none'
        data-app-portal
        style={{ zIndex: 100 }}
      />
    </PortalContext>
  )
}
