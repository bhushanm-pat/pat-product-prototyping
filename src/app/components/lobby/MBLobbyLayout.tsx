/**
 * MBLobbyLayout — MegaBonanza lobby
 *
 * Structurally similar to PF lobby but uses:
 * - MB-specific mock game data via app data getters
 * - MB game thumbnails (via brand.thumbnailBasePath)
 * - MB categories (via CategoryNavigation brand lookup)
 * - Feature flags disable: tournaments, creators, loyalty swimlane
 *
 * Uses MB-specific components where layout differs from PF:
 * - MBBottomBar (rounded rectangle, not PF's SVG-curved notch)
 * - Shared Header (both brands show logo + balances)
 * - Shared SidebarDrawer with MB-specific menu items
 *
 * @see native/megabonanza/src/screens/HomeScreen/
 * @see native/megabonanza/src/navigation/components/TabBar/
 */

import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrand, useBrandId } from '@/app/brands'
import { Footer } from '@/app/components/layout/Footer'
import { MBSidebarDrawer } from '@/app/components/layout/megabonanza/MBSidebarDrawer'
import { MBBottomBar } from '@/app/components/layout/megabonanza/MBBottomBar'
import { MBHeader } from '@/app/components/layout/megabonanza/MBHeader'
import { MBStickyBar } from '@/app/components/layout/megabonanza/MBStickyBar'
import { FeatureSwimlane } from '@/app/components/feature-swimlane'
import {
  EVENT_ART,
  FrontierJournalTile,
  TownEventAnnounceDialog,
  useLiveTownEvent,
} from '@/app/components/frontier-trail'
import { buildBrandedPath } from '@/app/config/routes'
import { ReturnTicketExitPrompt } from '@/app/components/return-ticket/ReturnTicketExitPrompt'
import { StyleSeriesRail } from '@/app/components/style-series'
import { WelcomeBackBrief, useWelcomeBackGate } from '@/app/components/welcome-back'
import { useHorizontalScrollIndex } from '@/app/hooks/useHorizontalScrollIndex'
import { useScrollThreshold } from '@/app/hooks/useScrollThreshold'
import { useScrollContainer } from '@/app/providers'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useInboxActions, useUnreadCount } from '@/app/stores/features/useInboxStore'
import { getLobbyCategories, getLobbyCategoryRoute } from '@/app/data/getLobbyGames'
import { GameSwimlane } from './GameSwimlane'
import { GameProvidersRow } from './GameProvidersRow'
import { MBJackpotBannersList } from './MBJackpotBannersList'
import { MBReferFriendBlock } from './MBReferFriendBlock'
import { ThemesSection } from './ThemesSection'
import { MBCategoryNavigation } from './MBCategoryNavigation'
import { MBTrailPlanCard } from './MBTrailPlanCard'
import { MBBigWinSwimlane } from './MBBigWinSwimlane'

/**
 * Hero slides are capped at 3 curated banners (+1 live event slide):
 * carousel engagement decays exponentially past slide 3, so provider ads
 * and social follow banners were cut from prime real estate
 * (docs/meta/ui/game-lobby.md §1.2/§4.2).
 *
 * @see native/megabonanza-app/src/hooks/useBanners/constants.ts
 */
const MB_BANNERS = [
  { src: '/assets/images/megabonanza/banners/hero-banner.webp', alt: 'MegaBonanza promotion' },
  { src: '/assets/images/megabonanza/banners/banner-loyalty-lounge.webp', alt: 'Loyalty Lounge' },
  { src: '/assets/images/megabonanza/banners/banner-fugaso.webp', alt: 'Fugaso games' },
]

/**
 * Meta surfaces render as single interstitial accents between game rows —
 * one per slot, a game row always within reach — instead of one stacked
 * block (docs/meta/ui/game-lobby.md §9.3 scroll-rhythm guidance). Keys are
 * MegaBonanza lobby category codes; placement starts after
 * the second game row (e2e contract: `lobby-game-priority.spec.ts`).
 */
const MB_LOBBY_INTERSTITIALS: Record<string, React.ComponentType> = {
  recommend: FrontierJournalTile,
  'paddys-picks': MBTrailPlanCard,
  themes: StyleSeriesRail,
}

/**
 * Renders the MBLobby Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const MBLobbyLayout = () => {
  const brandId = useBrandId()
  const welcomeBackActive = useWelcomeBackGate(brandId)
  const townEvent = useLiveTownEvent()
  const scrollContainer = useScrollContainer()
  const scrolled = useScrollThreshold(scrollContainer)
  const {
    ref: bannerScrollRef,
    activeIndex: activeBanner,
    handleScroll: handleBannerScroll,
  } = useHorizontalScrollIndex<HTMLDivElement>()
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()
  const { openInbox } = useInboxActions()
  const unreadCount = useUnreadCount()
  const navigate = useNavigate()
  const brand = useBrand()
  const lobbyCategories = getLobbyCategories('megabonanza')

  const handleNotificationsClick = useCallback(() => {
    openInbox()
  }, [openInbox])

  const handleGetCoinsClick = useCallback(() => {
    void navigate('/gold-coins')
  }, [navigate])

  const handleSearchClick = useCallback(() => {
    void navigate('/search')
  }, [navigate])

  // Render all categories in data array order (matches production order)

  // Bottom bar handlers are defined inline — no memoization needed for simple callbacks

  return (
    <>
      <section id='root-layout' className='relative flex min-h-full flex-col'>
        <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card'>
          <MBHeader scrolled={scrolled} />

          {/* Hero promo banner carousel — scrollable banners with pagination dots.
              A live Town Event takes the first slide and routes to the Journal. */}
          <div className='mb-hero-banner'>
            <div className='mb-hero-banner__scroll' ref={bannerScrollRef} onScroll={handleBannerScroll}>
              {townEvent && (
                <button
                  type='button'
                  className='mb-hero-banner__event'
                  data-testid='town-event-hero-slide'
                  aria-label={`${townEvent.promo.name} — ${townEvent.endsLabel}. Open Trail Journal`}
                  onClick={() => {
                    void navigate(buildBrandedPath('/albums', brandId))
                  }}
                >
                  <img
                    src={EVENT_ART[townEvent.promo.type]}
                    alt=''
                    className='mb-hero-banner__event-art'
                    draggable={false}
                  />
                  <span className='mb-hero-banner__event-scrim' aria-hidden='true' />
                  <span className='mb-hero-banner__event-text'>
                    <span className='mb-hero-banner__event-live'>Live event</span>
                    <span className='mb-hero-banner__event-name'>{townEvent.promo.name}</span>
                    <span className='mb-hero-banner__event-copy'>{townEvent.copy}</span>
                  </span>
                  <span className='mb-hero-banner__event-ends'>{townEvent.endsLabel}</span>
                </button>
              )}
              {MB_BANNERS.map((banner) => (
                <img
                  key={banner.src}
                  src={banner.src}
                  alt={banner.alt}
                  className='mb-hero-banner__image'
                  draggable={false}
                />
              ))}
            </div>
            <div className='mb-hero-banner__dots'>
              {[...(townEvent ? ['town-event'] : []), ...MB_BANNERS.map((banner) => banner.src)].map((key, i) => (
                <span
                  key={key}
                  className={`mb-hero-banner__dot${i === activeBanner ? ' mb-hero-banner__dot--active' : ''}`}
                />
              ))}
            </div>
          </div>

          <FeatureSwimlane showLoyalty={false} />

          {/* MB-specific category pills with icons — sticky below header
              Must be outside .main-container for position:sticky to work against scroll container */}
          <MBCategoryNavigation />

          {/* Lapsed-return brief only. Same-session re-engagement cards
              (last-game reentry, favorite hotlist) stay off the MB lobby —
              the Continue Playing row and the favorites nav pill are the
              native equivalents, and games stay first after a game return. */}
          {welcomeBackActive ? <WelcomeBackBrief /> : null}

          <div className='main-container limited flex-1'>
            {/* Categories in MegaBonanza lobby order with single
                meta interstitials between game rows — never a stacked block */}
            {lobbyCategories.map((category) => {
              const Interstitial = welcomeBackActive ? undefined : MB_LOBBY_INTERSTITIALS[category.code]

              let block: React.ReactNode = null
              if (category.type === 'jackpot') {
                block = <MBJackpotBannersList />
              } else if (category.type === 'ref-frnd') {
                block = <MBReferFriendBlock />
              } else if (category.code === 'themes') {
                block = <ThemesSection />
              } else if (category.type === 'providers') {
                block = <GameProvidersRow />
              } else if (category.products.length > 0) {
                block = (
                  <GameSwimlane
                    title={category.title}
                    icon={category.icon}
                    products={category.products}
                    categoryCode={category.code}
                    style={category.style as 'small' | 'large' | 'heading'}
                    lines={(category as { lines?: number }).lines}
                    viewAllText='Show all'
                    viewAllHref={getLobbyCategoryRoute('megabonanza', category.code)}
                  />
                )
              }

              if (block === null) return null
              return (
                <div key={category.code}>
                  {block}
                  {Interstitial ? <Interstitial /> : null}
                </div>
              )
            })}

            {/* Providers rendered inline via category.type === 'providers' */}

            {/* Big Win Swimlane — recent winners, native bigWinSwimlane theme */}
            <MBBigWinSwimlane />
          </div>

          <Footer />

          {/* ExpandableCategories omitted — native-only feature, not on production web */}

          <MBStickyBar />
          <MBBottomBar
            ctaLabel={brand.ctaLabel ?? 'Get Coins'}
            onGetCoins={handleGetCoinsClick}
            onNotifications={handleNotificationsClick}
            onSearch={handleSearchClick}
            onMenu={toggleSidebar}
            menuOpen={isSidebarOpen}
            notificationBadge={unreadCount}
          />
        </main>

        <MBSidebarDrawer />
        <TownEventAnnounceDialog />
        <ReturnTicketExitPrompt />
      </section>
    </>
  )
}
