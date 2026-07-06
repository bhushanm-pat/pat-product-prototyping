/**
 * Layout Store for Demo UI
 * Manages panel visibility, theme state, and viewport device/width selection.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_DEVICE_ID, getDeviceById } from '@/app/data/phoneDevices'
import { DEFAULT_BO_CATEGORY, isBOCategory, type BOCategory } from '@/backoffice/config/boCategories'
import { isRightPanelTabId, type RightPanelTabId } from '@/utils/rightPanelTabs'

export type { BOCategory }

/**
 * Viewport sizing mode
 * - device: Phone simulation with aspect ratio scaling
 * - fixedWidth: Exact pixel width, no scaling
 * - desktopPreview: Full available width, no frame, container queries active
 */
export type ViewportMode = 'device' | 'fixedWidth' | 'desktopPreview'

/**
 * Active view mode - frontend (PlayFame mock) or backoffice (Retool mock)
 */
export type ActiveMode = 'fe' | 'bo'

/**
 * Valid tab IDs for the left panel (FE mode)
 */
export type LeftPanelTab = 'animations' | 'features' | 'view'

/**
 * Valid tab IDs for the right panel (FE mode)
 */
export type RightPanelTab = RightPanelTabId

export interface LayoutStore {
  showLeftPanel: boolean
  showRightPanel: boolean
  /** Active tab in the left panel */
  leftPanelTab: LeftPanelTab
  /** Active tab in the right panel */
  rightPanelTab: RightPanelTab
  theme: 'dark' | 'light'
  accent: 'cyan' | 'green' | 'magenta' | 'orange' | 'blue' | 'violet' | 'red'

  /** Current viewport sizing mode */
  viewportMode: ViewportMode

  /** Currently selected phone device ID for viewport simulation (when mode is 'device') */
  selectedDeviceId: string

  /** Currently selected fixed width in pixels (when mode is 'fixedWidth') */
  selectedFixedWidth: number | null

  /** Current app route pathname (synced from router, not persisted) */
  currentPathname: string

  /** Active view mode - frontend (PlayFame) or backoffice (Retool) */
  activeMode: ActiveMode

  /** Active backoffice category (gaming-features or account) */
  boCategory: BOCategory

  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  setLeftPanel: (show: boolean) => void
  setRightPanel: (show: boolean) => void
  setTheme: (theme: 'dark' | 'light') => void
  setAccent: (accent: LayoutStore['accent']) => void

  /** Sets the selected phone device for viewport simulation (switches to device mode) */
  setSelectedDevice: (deviceId: string) => void

  /** Sets the selected fixed width (switches to fixedWidth mode) */
  setFixedWidth: (width: number) => void

  /** Switches to desktop preview mode (full width, no frame) */
  setDesktopPreview: () => void

  /** Sets the active view mode (fe or bo) */
  setActiveMode: (mode: ActiveMode) => void

  /** Sets the active backoffice category */
  setBOCategory: (category: BOCategory) => void

  /** Updates the current pathname (called from router context) */
  setCurrentPathname: (pathname: string) => void

  /** Sets the active left panel tab */
  setLeftPanelTab: (tab: LeftPanelTab) => void

  /** Sets the active right panel tab */
  setRightPanelTab: (tab: RightPanelTab) => void
}

/** Collapse side panels by default on mobile viewports */
const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768
const DEFAULT_FIXED_WIDTH = 375
const LEFT_PANEL_TABS = ['animations', 'features', 'view'] as const satisfies readonly LeftPanelTab[]
const ACTIVE_MODES = ['fe', 'bo'] as const satisfies readonly ActiveMode[]
const THEMES = ['dark', 'light'] as const satisfies readonly LayoutStore['theme'][]
const ACCENTS = [
  'cyan',
  'green',
  'magenta',
  'orange',
  'blue',
  'violet',
  'red',
] as const satisfies readonly LayoutStore['accent'][]
const VIEWPORT_MODES = ['device', 'fixedWidth', 'desktopPreview'] as const satisfies readonly ViewportMode[]

/**
 * Provides the use Layout Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      showLeftPanel: !isMobileViewport,
      showRightPanel: !isMobileViewport,
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      theme: 'light',
      accent: 'magenta',
      viewportMode: 'device',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      currentPathname: '/',
      activeMode: 'fe',
      boCategory: DEFAULT_BO_CATEGORY,

      toggleLeftPanel: () => {
        set((state) => ({ showLeftPanel: !state.showLeftPanel }))
      },
      toggleRightPanel: () => {
        set((state) => ({ showRightPanel: !state.showRightPanel }))
      },
      setLeftPanel: (show) => {
        set({ showLeftPanel: show })
      },
      setRightPanel: (show) => {
        set({ showRightPanel: show })
      },
      setTheme: (theme) => {
        set({ theme })
      },
      setAccent: (accent) => {
        set({ accent })
      },
      setSelectedDevice: (deviceId) => {
        set({
          selectedDeviceId: deviceId,
          viewportMode: 'device',
          selectedFixedWidth: null,
        })
      },
      setFixedWidth: (width) => {
        set({
          selectedFixedWidth: width,
          viewportMode: 'fixedWidth',
        })
      },
      setDesktopPreview: () => {
        set({ viewportMode: 'desktopPreview' })
      },
      setCurrentPathname: (pathname) => {
        set({ currentPathname: pathname })
      },
      setActiveMode: (mode) => {
        set({ activeMode: mode })
      },
      setBOCategory: (category) => {
        set({ boCategory: category })
      },
      setLeftPanelTab: (tab) => {
        set({ leftPanelTab: tab })
      },
      setRightPanelTab: (tab) => {
        set({ rightPanelTab: tab })
      },
    }),
    {
      name: 'demo-ui-layout',
      partialize: (state) => {
        return {
          accent: state.accent,
          activeMode: state.activeMode,
          boCategory: state.boCategory,
          leftPanelTab: state.leftPanelTab,
          rightPanelTab: state.rightPanelTab,
          selectedDeviceId: state.selectedDeviceId,
          selectedFixedWidth: state.selectedFixedWidth,
          showLeftPanel: state.showLeftPanel,
          showRightPanel: state.showRightPanel,
          theme: state.theme,
          viewportMode: state.viewportMode,
        }
      },
      merge: (persistedState, currentState) => {
        const merged = sanitizePersistedLayoutState(persistedState, currentState)
        if (isMobileViewport) {
          merged.showLeftPanel = false
          merged.showRightPanel = false
        }
        return merged
      },
    },
  ),
)

function sanitizePersistedLayoutState(persistedState: unknown, currentState: LayoutStore): LayoutStore {
  if (!isRecord(persistedState)) return currentState

  const selectedFixedWidth = normalizeFixedWidth(persistedState.selectedFixedWidth)
  const viewportMode = oneOf(persistedState.viewportMode, VIEWPORT_MODES, currentState.viewportMode)
  const normalizedFixedWidth =
    viewportMode === 'fixedWidth'
      ? (selectedFixedWidth ?? DEFAULT_FIXED_WIDTH)
      : viewportMode === 'desktopPreview'
        ? selectedFixedWidth
        : null

  return {
    ...currentState,
    accent: oneOf(persistedState.accent, ACCENTS, currentState.accent),
    activeMode: oneOf(persistedState.activeMode, ACTIVE_MODES, currentState.activeMode),
    boCategory: isBOCategory(persistedState.boCategory) ? persistedState.boCategory : currentState.boCategory,
    leftPanelTab: oneOf(persistedState.leftPanelTab, LEFT_PANEL_TABS, currentState.leftPanelTab),
    rightPanelTab: isRightPanelTabId(persistedState.rightPanelTab)
      ? persistedState.rightPanelTab
      : currentState.rightPanelTab,
    selectedDeviceId: normalizeDeviceId(persistedState.selectedDeviceId, currentState.selectedDeviceId),
    selectedFixedWidth: normalizedFixedWidth,
    showLeftPanel: booleanOr(persistedState.showLeftPanel, currentState.showLeftPanel),
    showRightPanel: booleanOr(persistedState.showRightPanel, currentState.showRightPanel),
    theme: oneOf(persistedState.theme, THEMES, currentState.theme),
    viewportMode,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function oneOf<const T extends readonly string[]>(value: unknown, allowed: T, fallback: T[number]): T[number] {
  if (typeof value === 'string' && allowed.includes(value)) return value
  return fallback
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function normalizeDeviceId(value: unknown, fallback: string): string {
  if (typeof value === 'string' && getDeviceById(value) !== undefined) return value
  if (getDeviceById(fallback) !== undefined) return fallback
  return DEFAULT_DEVICE_ID
}

function normalizeFixedWidth(value: unknown): number | null {
  if (value === null || value === undefined) return null
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null
  return Math.round(value)
}
