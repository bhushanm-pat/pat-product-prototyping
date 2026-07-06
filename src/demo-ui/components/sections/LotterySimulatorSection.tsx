import { Button } from '@/demo-ui/components/ui/Button'
import {
  useFormattedCountdown,
  useLotteryActions,
  useLotteryDialogState,
  useLotteryStore,
  useTicketBalance,
  useUIState,
} from '@/app/stores/features/useLotteryStore'
import { useEffect, useState } from 'react'
import { Section } from './Section'
import { StatusRow } from '../ui/feedback/StatusTable'

type DialogPreviewState = 'active' | 'draw' | 'win' | 'fail' | null
type LotteryRigOutcome = 1 | 2 | 3 | 'lose' | 'random'

const LOTTERY_RIG_OUTCOMES: Array<{
  id: string
  label: string
  outcome: LotteryRigOutcome
}> = [
  { id: 'random', label: 'Random', outcome: 'random' },
  { id: 'win-1st', label: 'Win 1st', outcome: 1 },
  { id: 'win-2nd', label: 'Win 2nd', outcome: 2 },
  { id: 'win-3rd', label: 'Win 3rd', outcome: 3 },
  { id: 'lose', label: 'Lose', outcome: 'lose' },
]

/**
 * Renders the Lottery Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LotterySimulatorSection = () => {
  const {
    reset,
    earnTickets,
    resetTickets,
    triggerImmediatePeriodEnd,
    setForceWin,
    setForceLose,
    preparePreviewMode,
    setCountdownTo,
  } = useLotteryActions()

  const { isOpen, open: openDialog, close: closeDialog } = useLotteryDialogState()
  const uiState = useUIState()
  const countdown = useFormattedCountdown()
  const { regularTickets } = useTicketBalance()
  const forceWinPosition = useLotteryStore((state) => state.forceWinPosition)
  const forceLose = useLotteryStore((state) => state.forceLose)
  const [activePreview, setActivePreview] = useState<DialogPreviewState>(null)

  useEffect(() => {
    if (!isOpen) {
      setActivePreview(null)
    }
  }, [isOpen])

  const handleOpenActive = () => {
    setActivePreview('active')
    preparePreviewMode('active')
    openDialog()
  }

  const handleOpenDraw = () => {
    setActivePreview('draw')
    preparePreviewMode('draw')
    openDialog()
  }

  const handleOpenWin = () => {
    setActivePreview('win')
    preparePreviewMode('win')
    openDialog()
  }

  const handleOpenFail = () => {
    setActivePreview('fail')
    preparePreviewMode('fail')
    openDialog()
  }

  const handleRigOutcome = (outcome: LotteryRigOutcome) => {
    setActivePreview(null)
    preparePreviewMode('active')
    if (regularTickets === 0) earnTickets(10)
    if (outcome === 'lose') {
      setForceLose(true)
    } else if (outcome === 'random') {
      setForceWin(null)
      setForceLose(false)
    } else {
      setForceWin(outcome)
    }
    setCountdownTo(5)
    openDialog()
  }

  const handleCloseDialog = () => {
    setActivePreview(null)
    closeDialog()
  }

  const handleReset = () => {
    setActivePreview(null)
    reset()
  }

  const isPreviewActive = (preview: DialogPreviewState) => isOpen && activePreview === preview
  const isRigOutcomeActive = (outcome: LotteryRigOutcome) =>
    outcome === 'lose'
      ? forceLose
      : outcome === 'random'
        ? !forceLose && forceWinPosition === null
        : forceWinPosition === outcome
  const rigOutcomeLabel = forceLose ? 'Lose' : forceWinPosition === null ? 'Random' : `Win ${String(forceWinPosition)}`

  return (
    <Section title='Lottery Simulator' defaultOpen data-testid='lottery-section'>
      <div className='flex flex-col gap-4'>
        {/* Outcome Control */}
        <div className='flex flex-col gap-2'>
          <span className='text-xs font-bold uppercase text-text-tertiary'>Rig Outcome</span>
          <div aria-label='Lottery rig outcome' className='flex flex-wrap gap-1' role='group'>
            {LOTTERY_RIG_OUTCOMES.map((item) => {
              const isActive = isRigOutcomeActive(item.outcome)
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`lottery-sim-${item.id}`}
                  key={item.id}
                  size='sm'
                  variant={isActive ? 'primary' : 'secondary'}
                  onClick={() => {
                    handleRigOutcome(item.outcome)
                  }}
                >
                  {item.label}
                </Button>
              )
            })}
          </div>
        </div>
        {/* Dialog Preview Controls */}
        <div className='flex flex-col gap-2'>
          <span className='text-xs font-bold uppercase text-text-tertiary'>Dialog Preview</span>
          <div aria-label='Lottery dialog preview' className='grid grid-cols-2 gap-1' role='group'>
            <Button
              data-testid='lottery-sim-preview-active'
              size='sm'
              variant={isPreviewActive('active') ? 'primary' : 'secondary'}
              onClick={isPreviewActive('active') ? handleCloseDialog : handleOpenActive}
              aria-pressed={isPreviewActive('active')}
            >
              Active
            </Button>
            <Button
              data-testid='lottery-sim-preview-draw'
              size='sm'
              variant={isPreviewActive('draw') ? 'primary' : 'secondary'}
              onClick={isPreviewActive('draw') ? handleCloseDialog : handleOpenDraw}
              aria-pressed={isPreviewActive('draw')}
            >
              Draw
            </Button>
            <Button
              data-testid='lottery-sim-preview-win'
              size='sm'
              variant={isPreviewActive('win') ? 'primary' : 'secondary'}
              onClick={isPreviewActive('win') ? handleCloseDialog : handleOpenWin}
              aria-pressed={isPreviewActive('win')}
            >
              Win
            </Button>
            <Button
              data-testid='lottery-sim-preview-fail'
              size='sm'
              variant={isPreviewActive('fail') ? 'primary' : 'secondary'}
              onClick={isPreviewActive('fail') ? handleCloseDialog : handleOpenFail}
              aria-pressed={isPreviewActive('fail')}
            >
              Fail
            </Button>
          </div>
          <p className='mt-1 text-[10px] text-text-tertiary'>Click active preview to close dialog</p>
        </div>

        {/* Status */}
        <div
          aria-label='Lottery simulator status'
          aria-live='polite'
          className='space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] p-2'
          data-testid='lottery-simulator-status'
          role='status'
        >
          <StatusRow label='State' value={<span className='font-bold uppercase'>{uiState}</span>} />
          <StatusRow label='Tickets' value={<span className='font-bold'>{regularTickets}</span>} />
          <StatusRow label='Rig' value={<span className='font-bold'>{rigOutcomeLabel}</span>} />
          <StatusRow label='Period Ends' value={<span className='font-mono font-bold'>{countdown}</span>} />
        </div>

        {/* Period Control */}
        <div className='flex flex-col gap-2'>
          <span className='text-xs font-bold uppercase text-text-tertiary'>Period Control</span>
          <Button
            data-testid='lottery-simulator-section-trigger-immediate-period-end'
            size='sm'
            variant='secondary'
            onClick={triggerImmediatePeriodEnd}
          >
            End Period Now
          </Button>
          <p className='text-[10px] text-text-tertiary'>Ends qualification period and generates draw result</p>
        </div>

        {/* Ticket Control */}
        <div className='flex flex-col gap-2'>
          <span className='text-xs font-bold uppercase text-text-tertiary'>Tickets</span>
          <div className='flex flex-wrap gap-1'>
            <Button
              data-testid='lottery-simulator-section-earn-tickets'
              size='sm'
              onClick={() => {
                earnTickets(1)
              }}
            >
              +1
            </Button>
            <Button
              data-testid='lottery-simulator-section-earn-tickets-2'
              size='sm'
              onClick={() => {
                earnTickets(10)
              }}
            >
              +10
            </Button>
            <Button
              data-testid='lottery-simulator-section-earn-tickets-3'
              size='sm'
              onClick={() => {
                earnTickets(100)
              }}
            >
              +100
            </Button>
            <Button
              data-testid='lottery-simulator-section-reset-tickets'
              size='sm'
              variant='danger'
              onClick={resetTickets}
              disabled={regularTickets === 0}
            >
              Clear
            </Button>
          </div>
        </div>

        <Button data-testid='lottery-simulator-section-reset' size='sm' variant='ghost' onClick={handleReset}>
          Reset System
        </Button>
      </div>
    </Section>
  )
}
