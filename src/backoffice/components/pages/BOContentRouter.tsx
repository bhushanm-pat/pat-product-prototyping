import React, { lazy, Suspense, type ComponentType, type ReactElement } from 'react'
import {
  gamingViewToRenderer,
  isGamingFeatureView,
  type GamingViewRenderer,
} from '@/backoffice/config/gamingNavigation'
import { useBoNavigation, type FeatureView } from '@/backoffice/stores/boNavigationStore'
import { JackpotsPage } from './jackpots/JackpotsPage'
import { LotteriesPage } from './lotteries'
import { InstantOffersPage } from './instant-offers/InstantOffersPage'
import { TournamentsPage } from './tournaments/TournamentsPage'
import { AvatarsPage } from './avatars/AvatarsPage'

type RetoolFeatureHostsModule = typeof import('@/backoffice/retool/integration/RetoolFeatureHosts')
type RetoolFeaturePageProps = { view: FeatureView }
type RetoolFeaturePageComponent = ComponentType<RetoolFeaturePageProps>
type ViewRendererFn = (view: FeatureView) => ReactElement

const loadRetoolFeaturePage = (selectPage: (module: RetoolFeatureHostsModule) => RetoolFeaturePageComponent) =>
  lazy(async () => {
    const module = await import('@/backoffice/retool/integration/RetoolFeatureHosts')
    return { default: selectPage(module) }
  })

const RetoolRandomRewardsPage = loadRetoolFeaturePage((module) => module.RetoolRandomRewardsPage)
const RetoolChainOffersPage = loadRetoolFeaturePage((module) => module.RetoolChainOffersPage)
const RetoolQuestLinesPage = loadRetoolFeaturePage((module) => module.RetoolQuestLinesPage)
const RetoolLoyaltyClubPage = loadRetoolFeaturePage((module) => module.RetoolLoyaltyClubPage)
const RetoolCollectiblesPage = loadRetoolFeaturePage((module) => module.RetoolCollectiblesPage)
const RetoolGamificationSuitePage = loadRetoolFeaturePage((module) => module.RetoolGamificationSuitePage)
const RetoolRewardTemplatesPage = lazy(async () => {
  const module = await import('@/backoffice/retool/integration/RetoolFeatureHosts')
  return { default: module.RetoolRewardTemplatesPage }
})

const renderRetoolPage = (page: ReactElement): ReactElement => <Suspense fallback={null}>{page}</Suspense>

/**
 * Retool list -> editor hosts are the accepted BO direction for these
 * gaming-feature categories. Keep random rewards, chain offers, questlines,
 * loyalty, collectibles, gamification, and reward templates on the Retool
 * host path; the older bespoke pages under `components/pages/*` are legacy
 * prototype drift and must not be reintroduced here.
 */
const viewRenderers: Record<GamingViewRenderer, ViewRendererFn> = {
  randomRewards: (view) => renderRetoolPage(<RetoolRandomRewardsPage view={view} />),
  chainOffers: (view) => renderRetoolPage(<RetoolChainOffersPage view={view} />),
  questLines: (view) => renderRetoolPage(<RetoolQuestLinesPage view={view} />),
  loyaltyClub: (view) => renderRetoolPage(<RetoolLoyaltyClubPage view={view} />),
  jackpots: (view) => <JackpotsPage view={view} />,
  lotteries: (view) => <LotteriesPage view={view} />,
  instantOffers: () => <InstantOffersPage />,
  tournaments: (view) => <TournamentsPage view={view} />,
  rewardTemplates: () => renderRetoolPage(<RetoolRewardTemplatesPage />),
  collectibles: (view) => renderRetoolPage(<RetoolCollectiblesPage view={view} />),
  gamificationSuite: (view) => renderRetoolPage(<RetoolGamificationSuitePage view={view} />),
  avatars: (view) => <AvatarsPage view={view} />,
}

/**
 * Renders the BOContent Router mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BOContentRouter: React.FC = () => {
  const { activeView } = useBoNavigation()

  if (!activeView) {
    return (
      <div className='flex items-center justify-center h-full text-bo-text-secondary'>
        <p>Select a feature from the sidebar</p>
      </div>
    )
  }

  return <ViewRenderer view={activeView} />
}

const ViewRenderer: React.FC<{ view: string }> = ({ view }) => {
  if (!isGamingFeatureView(view)) {
    return (
      <div className='flex items-center justify-center h-full text-bo-text-secondary'>
        <p>Unknown view: {view}</p>
      </div>
    )
  }

  const renderer = gamingViewToRenderer[view]
  return viewRenderers[renderer](view)
}
