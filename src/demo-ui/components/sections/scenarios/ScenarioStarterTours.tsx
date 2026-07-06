import { useRef, type ReactNode, type Ref, type RefObject } from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { useMediaQuery } from '@/demo-ui/hooks/useMediaQuery'
import {
  APP_TOUR_SHORTCUTS,
  BACKOFFICE_TOUR_SHORTCUTS,
  DEMO_TOUR_STOPS,
  openDemoTourStop,
  openAppTourShortcut,
  openBackofficeTourShortcut,
  type AppTourShortcut,
  type BackofficeTourShortcut,
} from '@/demo-ui/lib/demoTourShortcuts'

const STARTER_APP_TOUR_SHORTCUTS = APP_TOUR_SHORTCUTS
const STARTER_EXTRA_BACKOFFICE_TOUR_IDS = ['gamificationachievements'] as const

type StarterAppTour = { kind: 'app'; key: string; shortcut: (typeof APP_TOUR_SHORTCUTS)[number] }
type StarterBackofficeTour = {
  kind: 'backoffice'
  key: string
  shortcut: BackofficeTourShortcut
}

type StarterTourShortcut = Pick<
  AppTourShortcut | BackofficeTourShortcut,
  'description' | 'proof' | 'shortLabel' | 'surfaceLabel'
>

interface StarterTourGroupProps {
  children: ReactNode
  count: number
  groupRef?: Ref<HTMLDivElement>
  label: string
  testId: string
}

interface StarterTourButtonProps {
  iconName: 'settings' | 'sparkles'
  onOpen: () => void
  shortcut: StarterTourShortcut
  testId: string
}

const STARTER_APP_TOURS: StarterAppTour[] = STARTER_APP_TOUR_SHORTCUTS.map((shortcut) => ({
  key: shortcut.rightPanelTab,
  kind: 'app',
  shortcut,
}))

const STARTER_BACKOFFICE_TOURS: StarterBackofficeTour[] = [
  ...DEMO_TOUR_STOPS.filter(isBackofficeDemoTourStop).map((stop) => createStarterBackofficeTour(stop.shortcut)),
  ...STARTER_EXTRA_BACKOFFICE_TOUR_IDS.map((id) => createStarterBackofficeTour(findBackofficeTourShortcut(id))),
]

/** Renders compact starter shortcuts for empty scenario libraries. */
export function ScenarioStarterTours() {
  const isCompactTopbar = useMediaQuery('(max-width: 920px)')
  const firstStop = DEMO_TOUR_STOPS[0]
  const appGroupRef = useRef<HTMLDivElement | null>(null)
  const boGroupRef = useRef<HTMLDivElement | null>(null)

  const scrollToGroup = (groupRef: RefObject<HTMLDivElement | null>) => {
    groupRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div
      className='space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2'
      data-testid='scenario-starter-tours'
    >
      <div className='px-1'>
        <div className='text-[10px] font-bold text-accent uppercase tracking-wider'>Guided tours</div>
        <p className='mt-1 text-[10px] leading-snug text-text-tertiary'>
          Fast paths into app prototypes and matching Backoffice setup.
        </p>
      </div>

      <div className='space-y-2'>
        {firstStop ? (
          <Button
            ariaLabel={`Start employee tour: ${firstStop.shortcut.shortLabel}`}
            className='!h-auto w-full min-w-0 justify-start px-2 py-2 text-left [&>div]:w-full [&>div]:min-w-0 [&>div]:items-start [&>div]:justify-start'
            data-testid='scenario-starter-employee-tour'
            onClick={() => {
              openDemoTourStop(firstStop, { isCompactTopbar })
            }}
            size='sm'
            variant='primary'
          >
            <Icon className='mt-0.5 shrink-0' name='play' size={13} />
            <span className='min-w-0 flex-1'>
              <span className='block font-semibold text-text-primary'>Start employee tour</span>
              <span className='mt-1 block whitespace-normal text-[10px] leading-snug text-text-secondary'>
                Follow {String(DEMO_TOUR_STOPS.length)} ordered app and Backoffice stops.
              </span>
              <span className='mt-1 block whitespace-normal text-[9px] font-medium uppercase tracking-wide text-text-tertiary'>
                Step 1 · {firstStop.shortcut.shortLabel}
              </span>
            </span>
          </Button>
        ) : null}

        <div className='grid grid-cols-2 gap-1' data-testid='scenario-starter-group-jumps'>
          <Button
            ariaLabel={`Jump to App labs, ${String(STARTER_APP_TOURS.length)} shortcuts`}
            className='!h-auto min-w-0 justify-start px-2 py-1.5 text-left'
            data-testid='scenario-starter-jump-app'
            onClick={() => {
              scrollToGroup(appGroupRef)
            }}
            size='sm'
            variant='secondary'
          >
            <span className='min-w-0 text-[10px] font-semibold uppercase tracking-wide text-text-secondary'>
              App labs · {String(STARTER_APP_TOURS.length)}
            </span>
          </Button>
          <Button
            ariaLabel={`Jump to Backoffice setup, ${String(STARTER_BACKOFFICE_TOURS.length)} shortcuts`}
            className='!h-auto min-w-0 justify-start px-2 py-1.5 text-left'
            data-testid='scenario-starter-jump-bo'
            onClick={() => {
              scrollToGroup(boGroupRef)
            }}
            size='sm'
            variant='secondary'
          >
            <span className='min-w-0 text-[10px] font-semibold uppercase tracking-wide text-text-secondary'>
              Backoffice · {String(STARTER_BACKOFFICE_TOURS.length)}
            </span>
          </Button>
        </div>

        <StarterTourGroup
          count={STARTER_APP_TOURS.length}
          groupRef={appGroupRef}
          label='App labs'
          testId='scenario-starter-app-group'
        >
          {STARTER_APP_TOURS.map((tour) => (
            <StarterTourButton
              key={`${tour.kind}-${tour.key}`}
              iconName='sparkles'
              shortcut={tour.shortcut}
              testId={`scenario-starter-app-${tour.key}`}
              onOpen={() => {
                openAppTourShortcut(tour.shortcut, { isCompactTopbar })
              }}
            />
          ))}
        </StarterTourGroup>

        <StarterTourGroup
          count={STARTER_BACKOFFICE_TOURS.length}
          groupRef={boGroupRef}
          label='Backoffice setup'
          testId='scenario-starter-bo-group'
        >
          {STARTER_BACKOFFICE_TOURS.map((tour) => (
            <StarterTourButton
              key={`${tour.kind}-${tour.key}`}
              iconName='settings'
              shortcut={tour.shortcut}
              testId={`scenario-starter-bo-${tour.key}`}
              onOpen={() => {
                openBackofficeTourShortcut(tour.shortcut)
              }}
            />
          ))}
        </StarterTourGroup>
      </div>
    </div>
  )
}

function StarterTourGroup({ children, count, groupRef, label, testId }: StarterTourGroupProps) {
  return (
    <div ref={groupRef} className='scroll-mt-2 space-y-1.5' data-testid={testId}>
      <div className='flex items-center justify-between gap-2 px-1'>
        <div className='text-[9px] font-bold uppercase tracking-wider text-text-tertiary'>{label}</div>
        <div className='rounded-full border border-[var(--border-subtle)] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-text-tertiary'>
          {count}
        </div>
      </div>
      <div className='space-y-2'>{children}</div>
    </div>
  )
}

function StarterTourButton({ iconName, onOpen, shortcut, testId }: StarterTourButtonProps) {
  return (
    <Button
      ariaLabel={`Open ${shortcut.shortLabel}: ${shortcut.description}`}
      className='!h-auto w-full min-w-0 justify-start px-2 py-2 text-left [&>div]:w-full [&>div]:min-w-0 [&>div]:items-start [&>div]:justify-start'
      data-testid={testId}
      onClick={onOpen}
      size='sm'
      variant='secondary'
    >
      <Icon className='mt-0.5 shrink-0 text-accent' name={iconName} size={13} />
      <span className='min-w-0 flex-1'>
        <span className='flex min-w-0 flex-wrap items-center gap-1'>
          <span className='font-semibold text-text-primary'>{shortcut.shortLabel}</span>
          <span className='rounded-full border border-[var(--border-subtle)] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-text-tertiary'>
            {shortcut.surfaceLabel}
          </span>
        </span>
        <span className='mt-1 block whitespace-normal text-[10px] leading-snug text-text-secondary'>
          {shortcut.description}
        </span>
        <span className='mt-1 block whitespace-normal text-[9px] font-medium uppercase tracking-wide text-text-tertiary'>
          {shortcut.proof}
        </span>
      </span>
    </Button>
  )
}

function isBackofficeDemoTourStop(
  stop: (typeof DEMO_TOUR_STOPS)[number],
): stop is Extract<(typeof DEMO_TOUR_STOPS)[number], { kind: 'backoffice' }> {
  return stop.kind === 'backoffice'
}

function createStarterBackofficeTour(shortcut: BackofficeTourShortcut): StarterBackofficeTour {
  return {
    key: shortcut.id,
    kind: 'backoffice',
    shortcut,
  }
}

function findBackofficeTourShortcut(id: (typeof STARTER_EXTRA_BACKOFFICE_TOUR_IDS)[number]) {
  const shortcut = BACKOFFICE_TOUR_SHORTCUTS.find((candidate) => candidate.id === id)
  if (shortcut === undefined) {
    throw new Error(`Missing Backoffice starter tour shortcut: ${id}`)
  }

  return shortcut
}
