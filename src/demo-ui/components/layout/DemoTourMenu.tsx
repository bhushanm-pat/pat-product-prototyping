import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { useBoPaymentNavigation } from '@/backoffice/stores/boPaymentNavigationStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { DropdownMenu, type DropdownMenuItem } from '@/demo-ui/components/ui/DropdownMenu'
import { useMediaQuery } from '@/demo-ui/hooks/useMediaQuery'
import {
  APP_TOUR_SHORTCUTS,
  BACKOFFICE_TOUR_SHORTCUTS,
  DEMO_TOUR_STOPS,
  getActiveDemoTourStop,
  getActiveTourShortcut,
  getMatchingAppTourShortcutForBackofficeView,
  getNextDemoTourStop,
  isDemoTourStopActive,
  openDemoTourStop,
  openAppTourShortcut,
  openBackofficeTourShortcut,
} from '@/demo-ui/lib/demoTourShortcuts'
import { useLayoutStore, type LayoutStore } from '@/stores/layoutStore'

interface DemoTourMenuProps {
  compact?: boolean
}

/**
 * Renders topbar shortcuts for moving between app prototype controls and matching Backoffice views.
 */
export function DemoTourMenu({ compact = false }: DemoTourMenuProps) {
  const isCompactTopbar = useMediaQuery('(max-width: 920px)')
  const { activeMode, boCategory, rightPanelTab, showRightPanel } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      activeMode: state.activeMode,
      boCategory: state.boCategory,
      rightPanelTab: state.rightPanelTab,
      showRightPanel: state.showRightPanel,
    })),
  )
  const { activeTab: accountTab, generalInfoSubTab, integrationsSubTab } = useBoAccountNavigation()
  const { activeView } = useBoNavigation()
  const { activeView: paymentView } = useBoPaymentNavigation()
  const tourState = useMemo(
    () => ({
      accountTab,
      activeMode,
      activeView,
      boCategory,
      generalInfoSubTab,
      integrationsSubTab,
      paymentView,
      rightPanelTab,
      showRightPanel,
    }),
    [
      accountTab,
      activeMode,
      activeView,
      boCategory,
      generalInfoSubTab,
      integrationsSubTab,
      paymentView,
      rightPanelTab,
      showRightPanel,
    ],
  )
  const activeStop = getActiveDemoTourStop(tourState)
  const activeShortcut = activeStop?.shortcut ?? getActiveTourShortcut(tourState)
  const triggerLabel =
    activeStop === null
      ? activeShortcut === null
        ? 'TOUR'
        : compact
          ? 'T'
          : `TOUR · ${activeShortcut.shortLabel}`
      : compact
        ? `T${String(activeStop.step)}`
        : `TOUR ${String(activeStop.step)}/${String(DEMO_TOUR_STOPS.length)}`
  const triggerAriaLabel =
    activeStop === null
      ? activeShortcut === null
        ? 'Open guided tour shortcuts'
        : `Open guided tour shortcuts, current shortcut: ${activeShortcut.shortLabel}`
      : `Open guided tour shortcuts, current step ${String(activeStop.step)} of ${String(DEMO_TOUR_STOPS.length)}: ${activeStop.shortcut.shortLabel}`

  const items = useMemo<DropdownMenuItem[]>(() => {
    const nextStop = getNextDemoTourStop(tourState)
    const firstStop = DEMO_TOUR_STOPS[0]
    const matchingAppShortcut =
      activeMode === 'bo' && boCategory === 'gaming-features'
        ? getMatchingAppTourShortcutForBackofficeView(activeView)
        : null
    const pathItems = DEMO_TOUR_STOPS.map((stop) => ({
      checked: isDemoTourStopActive(stop, tourState),
      description: `${stop.shortcut.surfaceLabel} · ${stop.shortcut.description}`,
      label: `${String(stop.step)}. ${stop.shortcut.shortLabel}`,
      onClick: () => {
        openDemoTourStop(stop, { isCompactTopbar })
      },
      shortcut: stop.shortcut.proof,
      'data-testid': `tour-path-${stop.id}`,
    }))

    const appItems = APP_TOUR_SHORTCUTS.map((shortcut) => ({
      checked: activeMode === 'fe' && showRightPanel && rightPanelTab === shortcut.rightPanelTab,
      description: shortcut.description,
      label: shortcut.label,
      onClick: () => {
        openAppTourShortcut(shortcut, { isCompactTopbar })
      },
      shortcut: shortcut.proof,
      'data-testid': `tour-app-${shortcut.rightPanelTab}`,
    }))

    const backofficeItems = BACKOFFICE_TOUR_SHORTCUTS.map((shortcut) => ({
      checked: isDemoTourStopActive({ id: shortcut.id, kind: 'backoffice', shortcut, step: 0 }, tourState),
      description: shortcut.description,
      label: shortcut.label,
      onClick: () => {
        openBackofficeTourShortcut(shortcut)
      },
      shortcut: shortcut.proof,
      'data-testid': `tour-bo-${shortcut.id}`,
    }))

    return [
      ...(matchingAppShortcut === null
        ? []
        : [
            { label: 'Current BO view' },
            {
              description: `${matchingAppShortcut.shortLabel} · ${matchingAppShortcut.description}`,
              label: 'Open matching app prototype',
              onClick: () => {
                openAppTourShortcut(matchingAppShortcut, { isCompactTopbar })
              },
              shortcut: matchingAppShortcut.proof,
              'data-testid': 'tour-current-bo-open-app',
            },
            { label: '---' },
          ]),
      { label: 'Employee tour' },
      ...(firstStop === undefined
        ? []
        : [
            {
              description: `Step 1 of ${String(DEMO_TOUR_STOPS.length)} · ${firstStop.shortcut.shortLabel}`,
              label: 'Start employee tour',
              onClick: () => {
                openDemoTourStop(firstStop, { isCompactTopbar })
              },
              shortcut: firstStop.shortcut.proof,
              'data-testid': 'tour-start-employee',
            },
          ]),
      ...(activeStop === null
        ? []
        : [
            {
              description: `Step ${String(nextStop.step)} of ${String(DEMO_TOUR_STOPS.length)} · ${nextStop.shortcut.shortLabel}`,
              label: 'Next stop',
              onClick: () => {
                openDemoTourStop(nextStop, { isCompactTopbar })
              },
              shortcut: nextStop.shortcut.proof,
              'data-testid': 'tour-next-stop',
            },
          ]),
      { label: 'Tour path', items: pathItems },
      { label: '---' },
      { label: 'App simulators' },
      ...appItems,
      { label: '---' },
      { label: 'Backoffice' },
      ...backofficeItems,
    ]
  }, [activeMode, activeStop, activeView, boCategory, isCompactTopbar, rightPanelTab, showRightPanel, tourState])

  return (
    <DropdownMenu
      id='tour-menu'
      trigger={
        <Button
          ariaLabel={triggerAriaLabel}
          className={`min-w-max shrink-0 whitespace-nowrap py-1 font-medium tracking-wide ${compact ? 'px-1.5' : 'px-2'}`}
          data-testid='menu-tour'
          size='sm'
          variant='ghost'
        >
          {triggerLabel}
        </Button>
      }
      items={items}
      search={{
        ariaLabel: 'Search tour shortcuts',
        autoFocus: true,
        noResultsLabel: 'No tour shortcuts match this search.',
        placeholder: 'Search tour',
        testId: 'tour-menu-search',
      }}
      className='min-w-max shrink-0'
    />
  )
}
