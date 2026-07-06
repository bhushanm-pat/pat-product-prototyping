/**
 * CreatorLiveStreamPage
 *
 * Creator livestream page for PlayFame web (web-only feature, not on native).
 * This page displays a creator's live stream with:
 * - Video player (using local MP4 as mock stream)
 * - CometChat-style live chat
 * - Play Together widget for synchronized gameplay
 * - Creator info and follow button
 *
 * PRODUCTION REFERENCES:
 * - frontend/b2-playfame-ui/app/[locale]/(pages)/(creator)/[handle]/live/
 * - frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorStreamPage/
 * - backend/creator-service for streaming API
 *
 * @module pages/CreatorLiveStreamPage
 */

import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BottomNavigation, type BottomNavItem } from '@/app/components/layout/BottomNavigation'
import { Header } from '@/app/components/layout/Header'
import { PageShell } from '@/app/components/layout/PageShell'
import { SidebarDrawer } from '@/app/components/layout/SidebarDrawer'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useCurrentStream, useStreamActions, useMobileVisibility } from '@/app/stores/features/useLivestreamStore'
import { PlayTogetherCompact, PlayTogetherWidget } from '@/app/components/livestream/PlayTogetherWidget'
import { StreamChatPanel } from '@/app/components/livestream/StreamChatPanel'
import { StreamHeader } from '@/app/components/livestream/StreamHeader'
import { StreamVideoPlayer } from '@/app/components/livestream/StreamVideoPlayer'
import '@/app/styles/creator/creator-livestream.css'
import { m as MotionEl } from 'motion/react'

/* -----------------------------------------------------------------------------
 * Loading State Component
 * -------------------------------------------------------------------------- */

function StreamLoading() {
  return (
    <div className='livestream-page__loading'>
      <div className='livestream-page__loading-spinner' />
      <p>Loading stream...</p>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Error/Not Found State Component
 * -------------------------------------------------------------------------- */

function StreamNotFound({ handle }: { handle: string }) {
  const navigate = useNavigate()

  return (
    <div className='livestream-page__not-found'>
      <h2>Stream Not Available</h2>
      <p>The creator @{handle} is not currently live.</p>
      <MotionEl.button
        data-testid='creator-live-stream-page-navigate'
        type='button'
        className='livestream-page__back-btn'
        onClick={() => {
          void navigate('/')
        }}
      >
        Back to Lobby
      </MotionEl.button>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Main Page Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Creator Live Stream Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CreatorLiveStreamPage() {
  const navigate = useNavigate()
  const { handle = '' } = useParams<{ handle: string }>()
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()

  // Stream state
  const currentStream = useCurrentStream()
  const { loadStream, clearStream } = useStreamActions()
  const { isChatVisible, toggleChat } = useMobileVisibility()

  // Load stream on mount
  useEffect(() => {
    if (handle) {
      // Normalize handle - add @ if not present
      const normalizedHandle = handle.startsWith('@') ? handle : `@${handle}`
      loadStream(normalizedHandle)
    }

    return () => {
      clearStream()
    }
  }, [handle, loadStream, clearStream])

  // Handle back navigation
  const handleBack = () => {
    void navigate(-1)
  }

  // Bottom navigation items
  const bottomNavItems = useMemo<BottomNavItem[]>(
    () => [
      {
        icon: <img src='/assets/images/icons/lobby.svg' alt='' />,
        label: 'Lobby',
        onClick: () => void navigate('/'),
      },
      {
        icon: <img src='/assets/images/icons/megaphone.svg' alt='' />,
        label: 'Promotions',
        onClick: () => void navigate('/promotions/welcome'),
      },
      {
        type: 'cta' as const,
        label: 'Get Coins',
        onClick: () => void navigate('/shop'),
      },
      {
        icon: (
          <svg viewBox='0 0 24 24' fill='currentColor' width='20' height='20'>
            <path d='M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z' />
          </svg>
        ),
        label: 'Chat',
        active: isChatVisible,
        onClick: toggleChat,
      },
      {
        type: 'burger' as const,
        label: 'Menu',
        badge: 3,
        active: isSidebarOpen,
        onClick: toggleSidebar,
      },
    ],
    [navigate, isChatVisible, toggleChat, isSidebarOpen, toggleSidebar],
  )

  // Loading state - show while stream is loading
  if (!currentStream && handle) {
    // Brief delay to check if stream exists
    return (
      <>
        <PageShell header={<Header scrolled />} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
          <div className='livestream-page'>
            <StreamLoading />
          </div>
        </PageShell>
        <SidebarDrawer />
      </>
    )
  }

  // Not found state
  if (!currentStream) {
    return (
      <>
        <PageShell header={<Header scrolled />} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
          <div className='livestream-page'>
            <StreamNotFound handle={handle} />
          </div>
        </PageShell>
        <SidebarDrawer />
      </>
    )
  }

  return (
    <>
      <PageShell header={<Header scrolled />} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
        <div className='livestream-page'>
          {/* Stream Header - Creator info */}
          <StreamHeader onBack={handleBack} />

          {/* Main content area */}
          <div className='livestream-page__content'>
            {/* Video Player */}
            <div className='livestream-page__video'>
              <StreamVideoPlayer />
            </div>

            {/* Sidebar - Chat and Play Together */}
            <aside className={`livestream-page__sidebar ${isChatVisible ? 'livestream-page__sidebar--visible' : ''}`}>
              {/* Play Together Widget (compact on mobile) */}
              <div className='livestream-page__play-together-mobile'>
                <PlayTogetherCompact />
              </div>

              {/* Chat Panel */}
              <div className='livestream-page__chat'>
                <StreamChatPanel />
              </div>

              {/* Play Together Widget (full on desktop) */}
              <div className='livestream-page__play-together-desktop'>
                <PlayTogetherWidget />
              </div>
            </aside>
          </div>

          {/* Mobile Play Together - Fixed at bottom when chat hidden */}
          {!isChatVisible && (
            <div className='livestream-page__play-together-fixed'>
              <PlayTogetherCompact />
            </div>
          )}
        </div>
      </PageShell>

      <SidebarDrawer />
    </>
  )
}

export default CreatorLiveStreamPage
