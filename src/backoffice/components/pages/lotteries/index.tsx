import React from 'react'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { getLotteryViewComponent } from './lotteryViewRegistry'

interface LotteriesPageProps {
  view: FeatureView
}

/**
 * Renders the Lotteries Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LotteriesPage: React.FC<LotteriesPageProps> = ({ view }) => {
  const ViewComponent = getLotteryViewComponent(view)
  return ViewComponent ? <ViewComponent /> : null
}
