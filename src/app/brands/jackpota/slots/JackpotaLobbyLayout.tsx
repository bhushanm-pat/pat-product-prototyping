import { Link } from 'react-router-dom'

import { useBrandId } from '@/app/brands'
import { FavoriteHotlist } from '@/app/components/favorite-hotlist'
import { FeatureSwimlane } from '@/app/components/feature-swimlane'
import { LastGameReentryCard } from '@/app/components/last-game-reentry'
import { GameSwimlane } from '@/app/components/lobby/GameSwimlane'
import { PlayPaceCard } from '@/app/components/play-pace'
import { ReturnTicketCard } from '@/app/components/return-ticket'
import { StyleSeriesRail } from '@/app/components/style-series'
import { WelcomeBackBrief, useWelcomeBackGate } from '@/app/components/welcome-back'
import { getLobbyCategoryRoute } from '@/app/data/getLobbyGames'
import mockJackpotaLobbyData from '@/app/data/lobby/mockJackpotaLobbyData'
import { useHorizontalScrollIndex } from '@/app/hooks/useHorizontalScrollIndex'
import { useScrollThreshold } from '@/app/hooks/useScrollThreshold'
import { useScrollContainer } from '@/app/providers'
import { useSidebarState } from '@/app/stores/core/useUIStore'

import {
  JackpotaBottomBar,
  JackpotaCategoryNavigation,
  JackpotaExpandableCategories,
  JackpotaHeader,
} from './JackpotaLayout'
import { JackpotaSidebarDrawer } from './JackpotaSidebarDrawer'

const JACKPOTA_BANNERS = [
  {
    id: 'refer-friend',
    image: '/assets/images/jackpota/banners/refer-friend.png',
    alt: 'Better Together refer a friend promotion',
    href: '/refer-friend',
  },
  {
    id: 'jackpota-hunt',
    image: '/assets/images/jackpota/banners/jackpota-hunt.png',
    alt: 'Jackpota Hunt jackpot promotion',
    href: '/promotions/jackpota-hunt',
  },
  {
    id: 'free-coins-giveaways',
    image: '/assets/images/jackpota/banners/free-coins-giveaways.png',
    alt: 'Free coins giveaways',
    href: '/promotions/social',
  },
  {
    id: 'first-time-sc-offer',
    image: '/assets/images/jackpota/banners/first-time-sc-offer.png',
    alt: 'First time SC offer',
    href: '/gold-coins',
  },
  {
    id: 'hp-free-banner',
    image: '/assets/images/jackpota/banners/hp-free-banner.png',
    alt: 'Free coins everyday',
    href: '/promotions',
  },
]

const GAME_ROWS_BEFORE_LOBBY_META = 2
const JACKPOTA_BANNER_GAP_PX = 8
const JACKPOTA_LOBBY_META_AFTER_CATEGORY_CODE = mockJackpotaLobbyData.categories
  .filter((category) => category.products.length > 0)
  .at(GAME_ROWS_BEFORE_LOBBY_META - 1)?.code

function getJackpotaBannerStep(container: HTMLDivElement): number {
  const card = container.querySelector<HTMLElement>('.jackpota-lobby-hero__card')
  return card ? card.offsetWidth + JACKPOTA_BANNER_GAP_PX : container.clientWidth
}

/**
 * Renders the Jackpota Lobby Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaLobbyLayout() {
  const welcomeBackActive = useWelcomeBackGate(useBrandId())
  const scrollContainer = useScrollContainer()
  const scrolled = useScrollThreshold(scrollContainer)
  const {
    ref: bannerScrollRef,
    activeIndex: activeBanner,
    handleScroll: handleBannerScroll,
  } = useHorizontalScrollIndex<HTMLDivElement>({ getStep: getJackpotaBannerStep })
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()

  return (
    <section id='root-layout' className='relative flex min-h-full flex-col'>
      <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card'>
        <JackpotaHeader variant='lobby' menuOpen={isSidebarOpen} onMenu={toggleSidebar} />

        <div className={`jackpota-lobby-hero ${scrolled ? 'jackpota-lobby-hero--scrolled' : ''}`}>
          <div ref={bannerScrollRef} className='jackpota-lobby-hero__scroll' onScroll={handleBannerScroll}>
            {JACKPOTA_BANNERS.map((banner) => (
              <Link
                key={banner.id}
                data-testid='jackpota-lobby-banner'
                to={banner.href}
                className='jackpota-lobby-hero__card'
              >
                <img src={banner.image} alt={banner.alt} className='jackpota-lobby-hero__image' draggable={false} />
              </Link>
            ))}
          </div>
          <div className='jackpota-lobby-hero__dots'>
            {JACKPOTA_BANNERS.map((banner, index) => (
              <span
                key={banner.id}
                className={`jackpota-lobby-hero__dot${index === activeBanner ? ' jackpota-lobby-hero__dot--active' : ''}`}
              />
            ))}
          </div>
        </div>

        <FeatureSwimlane showLoyalty={false} />

        <JackpotaCategoryNavigation />

        {welcomeBackActive ? (
          <WelcomeBackBrief />
        ) : (
          <>
            <LastGameReentryCard />
            <FavoriteHotlist />
          </>
        )}

        <div className='main-container limited flex-1 jackpota-lobby__content'>
          {mockJackpotaLobbyData.categories
            .filter((category) => category.products.length > 0)
            .map((category) => (
              <div key={category.code}>
                <GameSwimlane
                  title={category.title}
                  icon={category.icon}
                  products={category.products}
                  categoryCode={category.code}
                  style={category.style as 'small' | 'large' | 'heading'}
                  lines={category.lines}
                  viewAllText='View all'
                  viewAllHref={getLobbyCategoryRoute('jackpota', category.code)}
                />
                {category.code === JACKPOTA_LOBBY_META_AFTER_CATEGORY_CODE && !welcomeBackActive ? (
                  <>
                    <PlayPaceCard />
                    <ReturnTicketCard />
                    <StyleSeriesRail />
                  </>
                ) : null}
              </div>
            ))}
        </div>

        <JackpotaExpandableCategories />
        <JackpotaBottomBar active='home' />
      </main>
      <JackpotaSidebarDrawer />
    </section>
  )
}

export default JackpotaLobbyLayout
