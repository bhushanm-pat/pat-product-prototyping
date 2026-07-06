import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { Section } from '@/demo-ui/components/sections/Section'
import {
  BACKOFFICE_TOUR_SHORTCUTS,
  openBackofficeTourShortcut,
  type BackofficeTourShortcut,
} from '@/demo-ui/lib/demoTourShortcuts'
import type { RightPanelTab } from '@/stores/layoutStore'
import { getRightPanelBackofficeHandoff } from '@/utils/rightPanelTabs'

type GamingBackofficeTourShortcut = Extract<BackofficeTourShortcut, { boCategory: 'gaming-features' }>

interface SimulatorBackofficeHandoffProps {
  activeTab: RightPanelTab
}

/** Cross-links app simulator panels to matching Backoffice mock setup. */
export function SimulatorBackofficeHandoff({ activeTab }: SimulatorBackofficeHandoffProps) {
  const handoff = getRightPanelBackofficeHandoff(activeTab)
  const shortcuts = handoff.shortcutViews.map(findBackofficeShortcut)

  return (
    <Section title='Backoffice Setup' defaultOpen data-testid={`simulator-bo-handoff-${activeTab}`}>
      <div className='space-y-3'>
        <p className='text-[10px] leading-snug text-text-tertiary'>{handoff.description}</p>

        <div className='grid grid-cols-1 gap-2'>
          {shortcuts.map((shortcut) => (
            <Button
              ariaLabel={`Open ${shortcut.label}: ${shortcut.description}`}
              className='!h-auto w-full min-w-0 justify-start px-2 py-2 text-left [&>div]:w-full [&>div]:min-w-0 [&>div]:items-start [&>div]:justify-start'
              data-testid={`simulator-bo-handoff-${activeTab}-${shortcut.urlView}`}
              key={shortcut.urlView}
              onClick={() => {
                openBackofficeTourShortcut(shortcut)
              }}
              size='sm'
              variant='secondary'
            >
              <Icon className='mt-0.5 shrink-0 text-accent' name='settings' size={13} />
              <span className='min-w-0 flex-1'>
                <span className='block font-semibold text-text-primary'>{shortcut.label}</span>
                <span className='mt-1 block whitespace-normal text-[10px] leading-snug text-text-secondary'>
                  {shortcut.description}
                </span>
                <span className='mt-1 block whitespace-normal text-[9px] font-medium uppercase tracking-wide text-text-tertiary'>
                  {shortcut.proof}
                </span>
              </span>
            </Button>
          ))}
        </div>
      </div>
    </Section>
  )
}

function findBackofficeShortcut(urlView: GamingBackofficeTourShortcut['urlView']): GamingBackofficeTourShortcut {
  const shortcut = BACKOFFICE_TOUR_SHORTCUTS.find(
    (candidate) => candidate.boCategory === 'gaming-features' && candidate.urlView === urlView,
  )
  if (shortcut === undefined || shortcut.boCategory !== 'gaming-features') {
    throw new Error(`Missing Backoffice tour shortcut for ${urlView}`)
  }
  return shortcut
}
