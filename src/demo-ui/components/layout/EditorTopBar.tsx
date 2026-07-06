/**
 * EditorTopBar Component - Ported from mdimension
 * Uses exact same CSS classes for identical styling.
 */

import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { getBoAccountTabParam } from '@/backoffice/config/accountUrlParams'
import { getBoViewParamForFeatureView } from '@/backoffice/config/gamingUrlParams'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigation } from '@/backoffice/stores/boPaymentNavigationStore'
import { useLayoutStore, type LayoutStore, type ActiveMode } from '@/stores/layoutStore'
import { useMediaQuery } from '@/demo-ui/hooks/useMediaQuery'
import { backofficeAreaOptions, getBackofficeCategoryParam, replaceTopbarShareUrl } from './editorTopBarModel'
import { EditorTopBarLeftActions, EditorTopBarRightActions } from './EditorTopBar.parts'

/**
 * Renders the Editor Top Bar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function EditorTopBar() {
  const {
    leftPanelVisible,
    rightPanelVisible,
    setLeftPanel,
    setRightPanel,
    leftPanelTab,
    rightPanelTab,
    theme,
    setTheme,
    accent,
    setAccent,
    activeMode,
    setActiveMode,
    boCategory,
    setBOCategory,
  } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      leftPanelVisible: state.activeMode === 'fe' ? state.showLeftPanel : false,
      rightPanelVisible: state.activeMode === 'fe' ? state.showRightPanel : false,
      setLeftPanel: state.setLeftPanel,
      setRightPanel: state.setRightPanel,
      leftPanelTab: state.leftPanelTab,
      rightPanelTab: state.rightPanelTab,
      theme: state.theme,
      setTheme: state.setTheme,
      accent: state.accent,
      setAccent: state.setAccent,
      activeMode: state.activeMode,
      setActiveMode: state.setActiveMode,
      boCategory: state.boCategory,
      setBOCategory: state.setBOCategory,
    })),
  )
  const { activeView } = useBoNavigation()
  const { activeTab: activeAccountTab, generalInfoSubTab, integrationsSubTab } = useBoAccountNavigation()
  const { activeView: activePaymentView } = useBoPaymentNavigation()

  const isCompactTopbar = useMediaQuery('(max-width: 920px)')

  const handleToggleLeftPanel = () => {
    const nextLeftPanelVisible = !leftPanelVisible
    const nextRightPanelVisible = isCompactTopbar && nextLeftPanelVisible ? false : rightPanelVisible

    setLeftPanel(nextLeftPanelVisible)
    if (isCompactTopbar && nextLeftPanelVisible) {
      setRightPanel(false)
    }
    replaceTopbarShareUrl({
      leftPanel: nextLeftPanelVisible ? leftPanelTab : false,
      mode: 'fe',
      rightPanel: nextRightPanelVisible ? rightPanelTab : false,
      theme,
    })
  }

  const handleToggleRightPanel = () => {
    const nextRightPanelVisible = !rightPanelVisible
    const nextLeftPanelVisible = isCompactTopbar && nextRightPanelVisible ? false : leftPanelVisible

    setRightPanel(nextRightPanelVisible)
    if (isCompactTopbar && nextRightPanelVisible) {
      setLeftPanel(false)
    }
    replaceTopbarShareUrl({
      leftPanel: nextLeftPanelVisible ? leftPanelTab : false,
      mode: 'fe',
      rightPanel: nextRightPanelVisible ? rightPanelTab : false,
      theme,
    })
  }

  const handleModeChange = (mode: ActiveMode) => {
    const layoutState = useLayoutStore.getState()

    setActiveMode(mode)
    replaceTopbarShareUrl(
      mode === 'fe'
        ? {
            leftPanel: layoutState.showLeftPanel ? layoutState.leftPanelTab : false,
            mode,
            rightPanel: layoutState.showRightPanel ? layoutState.rightPanelTab : false,
            theme: layoutState.theme,
          }
        : {
            backofficeAccountTab: boCategory === 'account' ? getBoAccountTabParam(activeAccountTab) : undefined,
            backofficeCategory: getBackofficeCategoryParam(boCategory),
            backofficeGeneralInfoSubTab:
              boCategory === 'account' && activeAccountTab === 'GeneralInfo' ? generalInfoSubTab : undefined,
            backofficeIntegrationsSubTab:
              boCategory === 'account' && activeAccountTab === 'Integrations' ? integrationsSubTab : undefined,
            backofficePaymentView: boCategory === 'payment' ? (activePaymentView ?? undefined) : undefined,
            backofficeView:
              boCategory === 'gaming-features' && activeView !== null
                ? getBoViewParamForFeatureView(activeView)
                : undefined,
            clearBackofficeDetailParams: true,
            leftPanel: false,
            mode,
            rightPanel: false,
            theme: layoutState.theme,
          },
    )
  }

  const modeItems = useMemo(
    () => [
      {
        checked: theme === 'light',
        label: 'Light',
        onClick: () => {
          setTheme('light')
          replaceTopbarShareUrl({ theme: 'light' })
        },
      },
      {
        checked: theme === 'dark',
        label: 'Dark',
        onClick: () => {
          setTheme('dark')
          replaceTopbarShareUrl({ theme: 'dark' })
        },
      },
    ],
    [theme, setTheme],
  )

  const accentItems = useMemo(
    () => [
      {
        checked: accent === 'cyan',
        label: 'Cyan',
        onClick: () => {
          setAccent('cyan')
        },
      },
      {
        checked: accent === 'blue',
        label: 'Blue',
        onClick: () => {
          setAccent('blue')
        },
      },
      {
        checked: accent === 'green',
        label: 'Green',
        onClick: () => {
          setAccent('green')
        },
      },
      {
        checked: accent === 'magenta',
        label: 'Magenta',
        onClick: () => {
          setAccent('magenta')
        },
      },
      {
        checked: accent === 'orange',
        label: 'Orange',
        onClick: () => {
          setAccent('orange')
        },
      },
      {
        checked: accent === 'violet',
        label: 'Violet',
        onClick: () => {
          setAccent('violet')
        },
      },
      {
        checked: accent === 'red',
        label: 'Red',
        onClick: () => {
          setAccent('red')
        },
      },
    ],
    [accent, setAccent],
  )

  const backofficeAreaItems = useMemo(
    () =>
      activeMode === 'bo'
        ? backofficeAreaOptions.map((option) => ({
            checked: boCategory === option.value,
            description: option.description,
            label: option.label,
            onClick: () => {
              setBOCategory(option.value)
              replaceTopbarShareUrl({
                backofficeCategory: option.urlParam,
                backofficeAccountTab: option.value === 'account' ? getBoAccountTabParam(activeAccountTab) : undefined,
                backofficeGeneralInfoSubTab:
                  option.value === 'account' && activeAccountTab === 'GeneralInfo' ? generalInfoSubTab : undefined,
                backofficeIntegrationsSubTab:
                  option.value === 'account' && activeAccountTab === 'Integrations' ? integrationsSubTab : undefined,
                backofficePaymentView: option.value === 'payment' ? (activePaymentView ?? undefined) : undefined,
                backofficeView:
                  option.value === 'gaming-features' && activeView !== null
                    ? getBoViewParamForFeatureView(activeView)
                    : undefined,
                clearBackofficeDetailParams: true,
                leftPanel: false,
                mode: 'bo' as const,
                rightPanel: false,
                theme,
              })
            },
            'data-testid': `view-bo-area-${option.value}`,
          }))
        : [],
    [
      activeAccountTab,
      activeMode,
      activePaymentView,
      activeView,
      boCategory,
      generalInfoSubTab,
      integrationsSubTab,
      setBOCategory,
      theme,
    ],
  )

  const layoutItems = useMemo(
    () =>
      activeMode === 'fe'
        ? [
            {
              checked: !leftPanelVisible && !rightPanelVisible,
              description: 'Hide controls and data panels.',
              label: 'Presentation view',
              onClick: () => {
                setLeftPanel(false)
                setRightPanel(false)
                replaceTopbarShareUrl({
                  leftPanel: false,
                  mode: 'fe',
                  rightPanel: false,
                  theme,
                })
              },
              'data-testid': 'view-layout-presentation',
            },
            {
              checked: leftPanelVisible && !rightPanelVisible,
              description: 'Show controls panel.',
              label: 'Controls panel',
              onClick: () => {
                setLeftPanel(true)
                setRightPanel(false)
                replaceTopbarShareUrl({
                  leftPanel: leftPanelTab,
                  mode: 'fe',
                  rightPanel: false,
                  theme,
                })
              },
              'data-testid': 'view-layout-controls',
            },
            {
              checked: !leftPanelVisible && rightPanelVisible,
              description: 'Show selected simulator/data panel.',
              label: 'Simulator panel',
              onClick: () => {
                setLeftPanel(false)
                setRightPanel(true)
                replaceTopbarShareUrl({
                  leftPanel: false,
                  mode: 'fe',
                  rightPanel: rightPanelTab,
                  theme,
                })
              },
              'data-testid': 'view-layout-simulator',
            },
            ...(!isCompactTopbar
              ? [
                  {
                    checked: leftPanelVisible && rightPanelVisible,
                    description: 'Show controls and data panels.',
                    label: 'Workbench view',
                    onClick: () => {
                      setLeftPanel(true)
                      setRightPanel(true)
                      replaceTopbarShareUrl({
                        leftPanel: leftPanelTab,
                        mode: 'fe',
                        rightPanel: rightPanelTab,
                        theme,
                      })
                    },
                    'data-testid': 'view-layout-workbench',
                  },
                ]
              : []),
          ]
        : [],
    [
      activeMode,
      isCompactTopbar,
      leftPanelTab,
      leftPanelVisible,
      rightPanelTab,
      rightPanelVisible,
      setLeftPanel,
      setRightPanel,
      theme,
    ],
  )

  const viewItems = useMemo(
    () => [
      ...(backofficeAreaItems.length > 0
        ? [{ label: 'Backoffice area' }, ...backofficeAreaItems, { label: '---' }]
        : []),
      ...layoutItems,
      ...(layoutItems.length > 0 ? [{ label: '---' }] : []),
      { label: 'Theme', items: modeItems },
      { label: 'Accent', items: accentItems },
    ],
    [backofficeAreaItems, layoutItems, modeItems, accentItems],
  )

  return (
    <div
      className={`demo-topbar glass-panel h-12 flex items-center z-40 shrink-0 select-none relative mb-2 rounded-xl mx-2 mt-2 ${isCompactTopbar ? 'px-1' : 'px-4'}`}
      data-demo-ui-topbar='true'
      data-testid='top-bar'
    >
      <EditorTopBarLeftActions
        activeMode={activeMode}
        isCompactTopbar={isCompactTopbar}
        leftPanelVisible={leftPanelVisible}
        onModeChange={handleModeChange}
        onToggleLeftPanel={handleToggleLeftPanel}
        viewItems={viewItems}
      />
      <EditorTopBarRightActions
        activeMode={activeMode}
        isCompactTopbar={isCompactTopbar}
        onToggleRightPanel={handleToggleRightPanel}
        rightPanelVisible={rightPanelVisible}
      />
    </div>
  )
}
