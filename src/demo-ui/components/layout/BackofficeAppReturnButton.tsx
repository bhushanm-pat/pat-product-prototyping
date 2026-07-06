import { useShallow } from 'zustand/react/shallow'
import { useBoNavigation } from '@/backoffice/stores/boNavigationStore'
import { getMatchingAppTourShortcutForBackofficeView, openAppTourShortcut } from '@/demo-ui/lib/demoTourShortcuts'
import { useLayoutStore, type LayoutStore } from '@/stores/layoutStore'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface BackofficeAppReturnButtonProps {
  compact?: boolean
}

/** Visible BO-to-app shortcut for Gaming Backoffice views with matching app labs. */
export function BackofficeAppReturnButton({ compact = false }: BackofficeAppReturnButtonProps) {
  const { activeMode, boCategory } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      activeMode: state.activeMode,
      boCategory: state.boCategory,
    })),
  )
  const { activeView } = useBoNavigation()

  if (activeMode !== 'bo' || boCategory !== 'gaming-features') return null

  const shortcut = getMatchingAppTourShortcutForBackofficeView(activeView)
  if (shortcut === null) return null

  return (
    <Button
      ariaLabel={`Open matching app prototype: ${shortcut.shortLabel}`}
      className={`min-w-max shrink-0 whitespace-nowrap py-1 font-medium tracking-wide ${compact ? 'px-1.5' : 'px-2'}`}
      data-testid='bo-open-matching-app'
      onClick={() => {
        openAppTourShortcut(shortcut, { isCompactTopbar: compact })
      }}
      size='sm'
      tooltip={shortcut.description}
      variant='secondary'
    >
      <Icon name='arrow-left' size={13} />
      {compact ? null : <span>Open {shortcut.shortLabel}</span>}
    </Button>
  )
}
