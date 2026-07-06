/** Media query where demo harness side panels must be mutually exclusive. */
export const COMPACT_PANEL_MEDIA_QUERY = '(max-width: 920px)'

interface FrontendPanelVisibility {
  activeMode: 'bo' | 'fe'
  showLeftPanel: boolean
  showRightPanel: boolean
}

/** Returns whether the demo harness must use mutually exclusive side panels. */
export function isCompactPanelViewport(): boolean {
  if (typeof window === 'undefined') return false
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(COMPACT_PANEL_MEDIA_QUERY).matches
  }

  return window.innerWidth <= 920
}

/** Resolves frontend side-panel visibility so compact viewports never restore both panels open. */
export function resolveCompactFrontendPanelVisibility(state: FrontendPanelVisibility): {
  showLeftPanel: boolean
  showRightPanel: boolean
} {
  if (state.activeMode === 'fe' && state.showLeftPanel && state.showRightPanel && isCompactPanelViewport()) {
    return {
      showLeftPanel: false,
      showRightPanel: true,
    }
  }

  return {
    showLeftPanel: state.showLeftPanel,
    showRightPanel: state.showRightPanel,
  }
}
