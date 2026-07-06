/**
 * Backoffice Navigation Store
 * Manages active view state for the Gaming Features sidebar navigation.
 * Structure matches retool/remote-admin/apps/admin/GameFeatures/sidebar.rsx
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  defaultGamingFeatureGroup,
  defaultGamingFeatureView,
  gamingViewToGroup,
  type GamingFeatureGroup,
  type GamingFeatureView,
} from '@/backoffice/config/gamingNavigation'
import { createGroupedNavigationStore, type GroupedNavigationState } from '@/backoffice/stores/groupedNavigationStore'

/** Sidebar feature groups matching Retool GameFeatures sidebar.rsx exactly. */
export type FeatureGroup = GamingFeatureGroup

/** Sub-views within each feature group - matches Retool ProductsMainContainer views. */
export type FeatureView = GamingFeatureView

type BONavigationState = GroupedNavigationState<FeatureGroup, FeatureView>

/**
 * Provides the use Bo Navigation Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useBoNavigationStore = create<BONavigationState>(
  createGroupedNavigationStore<FeatureGroup, FeatureView>({
    defaultExpandedGroups: [defaultGamingFeatureGroup],
    defaultView: defaultGamingFeatureView,
    viewToGroup: gamingViewToGroup,
  }),
)

/** Selector hook for common navigation state */
export const useBoNavigation = () =>
  useBoNavigationStore(
    useShallow((state) => ({
      expandedGroups: state.expandedGroups,
      activeView: state.activeView,
      toggleGroup: state.toggleGroup,
      setActiveView: state.setActiveView,
    })),
  )
