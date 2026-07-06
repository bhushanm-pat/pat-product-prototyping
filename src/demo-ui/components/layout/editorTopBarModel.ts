import {
  BACKOFFICE_AREA_OPTIONS,
  getBackofficeCategoryParam,
  type BackofficeAreaOption,
} from '@/backoffice/config/boCategories'
import { useLayoutStore, type ActiveMode } from '@/stores/layoutStore'
import { replaceDemoShareUrl, type ReplaceDemoShareUrlParams } from '@/demo-ui/lib/demoShareUrl'
import { buildFrontendShareParams } from '@/demo-ui/lib/frontendShareParams'

/** Mode toggle options for full-width top bar. */
export const modeToggleOptions: Array<{ value: ActiveMode; label: string }> = [
  { value: 'fe', label: 'App' },
  { value: 'bo', label: 'Backoffice' },
]

/** Compact mode toggle labels for narrow top bar layouts. */
export const compactModeToggleOptions: Array<{ value: ActiveMode; label: string }> = [
  { value: 'fe', label: 'App' },
  { value: 'bo', label: 'BO' },
]

export type { BackofficeAreaOption }

/** Top-level BO category switcher options. */
export const backofficeAreaOptions = BACKOFFICE_AREA_OPTIONS

/**
 * Replaces the demo URL from top-bar controls, preserving route only for FE app mode.
 */
export function replaceTopbarShareUrl(params: ReplaceDemoShareUrlParams): void {
  const layout = useLayoutStore.getState()

  replaceDemoShareUrl(
    buildFrontendShareParams(layout, {
      ...params,
      includeMode: params.mode !== undefined,
      includePanels: params.leftPanel !== undefined || params.rightPanel !== undefined,
    }),
  )
}

export { getBackofficeCategoryParam }
