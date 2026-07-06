import type { BrandId } from '@/app/brands'
import type { ActiveMode, LayoutStore } from '@/stores/layoutStore'
import type { ReplaceDemoShareUrlParams } from '@/demo-ui/lib/demoShareUrl'

import { resolveCompactFrontendPanelVisibility } from './compactPanelState'

interface FrontendShareState {
  activeMode: ActiveMode
  currentPathname: string
  leftPanelTab: LayoutStore['leftPanelTab']
  rightPanelTab: LayoutStore['rightPanelTab']
  showLeftPanel: boolean
  showRightPanel: boolean
  theme: LayoutStore['theme']
}

interface BuildFrontendShareParamsOptions extends ReplaceDemoShareUrlParams {
  brand?: BrandId
  includeMode?: boolean
  includePanels?: boolean
  mode?: ActiveMode
  routePathname?: string
}

/**
 * Builds frontend share URL params from harness layout state.
 *
 * This owns route preservation and compact-panel normalization. Callers can
 * opt out of writing mode or panel params for partial URL updates.
 */
export function buildFrontendShareParams(
  state: FrontendShareState,
  options: BuildFrontendShareParamsOptions = {},
): ReplaceDemoShareUrlParams {
  const { includeMode = true, includePanels = true, routePathname, theme = state.theme, ...params } = options
  const mode = params.mode ?? state.activeMode
  const pathname = routePathname ?? params.route ?? state.currentPathname
  const panelVisibility = resolveCompactFrontendPanelVisibility({
    activeMode: mode,
    showLeftPanel: state.showLeftPanel,
    showRightPanel: state.showRightPanel,
  })

  const shareParams: ReplaceDemoShareUrlParams = {
    ...params,
    clearRouteParam: mode !== 'fe' || pathname === '/',
    pathname: '/',
    route: mode === 'fe' && pathname !== '/' ? pathname : undefined,
    theme,
  }

  if (includeMode) {
    shareParams.mode = mode
  }

  if (includePanels) {
    shareParams.leftPanel =
      params.leftPanel ?? (mode === 'fe' && panelVisibility.showLeftPanel ? state.leftPanelTab : false)
    shareParams.rightPanel =
      params.rightPanel ?? (mode === 'fe' && panelVisibility.showRightPanel ? state.rightPanelTab : false)
  }

  return shareParams
}
