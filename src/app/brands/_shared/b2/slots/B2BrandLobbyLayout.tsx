import type { ReactNode } from 'react'

import { useBrandId } from '@/app/brands'
import { FavoriteHotlist } from '@/app/components/favorite-hotlist'
import { FeatureSwimlane } from '@/app/components/feature-swimlane'
import { Footer } from '@/app/components/layout/Footer'
import { LastGameReentryCard } from '@/app/components/last-game-reentry'
import { GameSwimlane } from '@/app/components/lobby/GameSwimlane'
import { StyleSeriesRail } from '@/app/components/style-series'
import { WelcomeBackBrief, useWelcomeBackGate } from '@/app/components/welcome-back'
import type { LobbyCategory } from '@/app/data/getLobbyGames'
import { getLobbyCategoryRoute } from '@/app/data/getLobbyGames'
import { useScrollThreshold } from '@/app/hooks/useScrollThreshold'
import { useScrollContainer } from '@/app/providers'

import { B2BrandBottomBar, B2BrandCategoryNavigation, B2BrandHeader, B2BrandSidebarDrawer } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'
import { B2BrandLobbyHero } from './B2BrandLobbyHero'

interface B2BrandLobbyLayoutProps {
  config: B2BrandLayoutConfig
  data: { categories: LobbyCategory[] }
  prototypeRail?: ReactNode
}

/**
 * Renders the shared B2 lobby with brand chrome, prototype rails, and game swimlanes.
 *
 * @param props - Lobby layout props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @param props.data - Lobby category data used to render game swimlanes.
 * @param props.prototypeRail - Optional brand-owned prototype rail inserted before standard B2 recommendation rails.
 * @returns The complete B2 lobby layout surface.
 */
export function B2BrandLobbyLayout({ config, data, prototypeRail = null }: B2BrandLobbyLayoutProps) {
  const welcomeBackActive = useWelcomeBackGate(useBrandId())
  const scrollContainer = useScrollContainer()
  const scrolled = useScrollThreshold(scrollContainer)

  return (
    <section id='root-layout' className='relative flex min-h-full flex-col'>
      <main className='lobby-main-container Layout_fullContent Layout_isFullWidthContainer w-full min-h-full flex-1 bg-surface-base flex flex-col relative shadow-card b2-brand-page'>
        <B2BrandHeader config={config} variant='lobby' />
        <B2BrandLobbyHero config={config} scrolled={scrolled} />

        <FeatureSwimlane showLoyalty={false} />

        <B2BrandCategoryNavigation config={config} />
        {welcomeBackActive ? (
          <WelcomeBackBrief />
        ) : (
          <>
            {prototypeRail}
            <StyleSeriesRail />
            <LastGameReentryCard />
            <FavoriteHotlist />
          </>
        )}

        <div className='main-container limited flex-1 b2-brand-lobby__content'>
          {data.categories.map((category) =>
            category.products.length > 0 ? (
              <GameSwimlane
                key={category.code}
                title={category.title}
                icon={category.icon}
                products={category.products}
                categoryCode={category.code}
                style={category.style as 'small' | 'large' | 'heading'}
                lines={category.lines}
                viewAllText='View all'
                viewAllHref={getLobbyCategoryRoute(config.brandId, category.code)}
              />
            ) : null,
          )}
        </div>

        <Footer />
        <B2BrandBottomBar config={config} active='home' />
      </main>
      <B2BrandSidebarDrawer config={config} />
    </section>
  )
}
