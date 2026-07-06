import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import { gamingViewToUrlParam, type GamingFeatureViewUrlParam } from '@/backoffice/config/gamingNavigation'
import type { BoViewParam } from '@/utils/urlParams'

const CANONICAL_BO_VIEW_PARAM_TO_FEATURE_VIEW = Object.fromEntries(
  Object.entries(gamingViewToUrlParam).map(([view, param]) => [param, view]),
) as Record<GamingFeatureViewUrlParam, FeatureView>

const LEGACY_BO_VIEW_PARAM_ALIASES = {
  collectiblesitems: 'CollectiblesCollectionsView',
  collectibleswizard: 'CollectiblesCollectionsView',
  collectiblesanalytics: 'CollectiblesCollectionsView',
} satisfies Partial<Record<BoViewParam, FeatureView>>

/**
 * Maps compact BO view URL params to Gaming Features view ids.
 *
 * Canonical params are derived from `gamingNavigation`; aliases stay here so
 * old shared links keep resolving without becoming preferred outbound params.
 */
export const BO_VIEW_PARAM_TO_FEATURE_VIEW = {
  ...CANONICAL_BO_VIEW_PARAM_TO_FEATURE_VIEW,
  ...LEGACY_BO_VIEW_PARAM_ALIASES,
} as Record<BoViewParam, FeatureView>

/**
 * Resolves a Gaming Features view id to its compact share URL parameter.
 */
export function getBoViewParamForFeatureView(view: FeatureView): BoViewParam | undefined {
  return gamingViewToUrlParam[view]
}
