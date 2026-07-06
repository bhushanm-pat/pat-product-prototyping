/**
 * SlotMachineSection Component
 *
 * Editor section for controlling slot machine outcomes.
 * Allows setting win probability and queuing forced win/loss streaks.
 *
 * Features:
 * - Win probability slider (0-100%)
 * - Force win/loss streak buttons
 * - Queue status display
 * - Clear queue button
 */

import { useSlotMachineControlActions, useSlotMachineControlData } from '@/app/stores/features/useSlotMachineStore'
import React from 'react'
import { Button } from '../ui/Button'
import { NumberInput } from '../ui/forms/NumberInput'
import { StatusRow } from '../ui/feedback/StatusTable'
import { Section } from './Section'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

const SLOT_PROBABILITY_PRESETS = [
  { id: 'always-lose', label: 'Always lose', value: 0 },
  { id: 'balanced', label: 'Balanced', value: 50 },
  { id: 'always-win', label: 'Always win', value: 100 },
]

/**
 * ForceOutcomeButton Component
 *
 * A specialized button for queuing forced outcomes.
 * Shows the outcome type and count with appropriate styling.
 */
interface ForceOutcomeButtonProps {
  type: 'win' | 'lose'
  count: number
  onClick: () => void
  'data-testid'?: string
}

const ForceOutcomeButton: React.FC<ForceOutcomeButtonProps> = ({ type, count, onClick, 'data-testid': testId }) => {
  const isWin = type === 'win'
  const label = isWin ? `Queue ${String(count)} forced wins` : `Queue ${String(count)} forced losses`

  return (
    <MotionEl.button
      aria-label={label}
      data-testid={testId}
      type='button'
      onClick={onClick}
      className='flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-all hover:scale-[1.02] active:scale-[0.98]'
      style={sx({
        backgroundColor: isWin ? 'var(--bg-success)' : 'var(--bg-danger)',
        borderColor: isWin ? 'var(--border-success)' : 'var(--border-danger)',
        color: isWin ? 'var(--text-success)' : 'var(--text-danger)',
      })}
    >
      <span
        className='inline-block w-2 h-2 rounded-full'
        style={sx({
          backgroundColor: isWin ? 'var(--text-success)' : 'var(--text-danger)',
        })}
      />
      {isWin ? 'Win' : 'Lose'} {count}
    </MotionEl.button>
  )
}

/**
 * SlotMachineSection Component
 *
 * @returns Slot machine control section with probability and force outcome controls
 */
export const SlotMachineSection: React.FC = () => {
  const { winProbability, queueLength, queueSummary, lastOutcome } = useSlotMachineControlData()
  const { setWinProbability, queueForcedOutcomes, clearQueue } = useSlotMachineControlActions()
  const displayQueueSummary = queueLength > 0 && queueSummary.trim().length === 0 ? 'Unknown outcomes' : queueSummary

  // Format last outcome for display
  const formatLastOutcome = (outcome: string | null): string => {
    if (outcome === null) return '—'
    if (outcome === 'win') return 'Win'
    if (outcome === 'lose') return 'Loss'
    return 'Unknown'
  }

  return (
    <Section title='Slot Machine' defaultOpen={true} data-testid='slotmachine-section'>
      <div className='space-y-4'>
        {/* Status Display */}
        <div aria-label='Slot machine status' className='space-y-1' role='status'>
          <StatusRow
            label='Last Spin'
            value={
              <span
                style={sx({
                  color:
                    lastOutcome === 'win'
                      ? 'var(--text-success)'
                      : lastOutcome === 'lose'
                        ? 'var(--text-danger)'
                        : 'var(--text-tertiary)',
                })}
              >
                {formatLastOutcome(lastOutcome)}
              </span>
            }
          />
          <StatusRow
            label='Queue'
            value={
              <span
                style={sx({
                  color: queueLength > 0 ? 'var(--text-primary)' : 'var(--text-tertiary)',
                })}
              >
                {displayQueueSummary}
              </span>
            }
          />
        </div>

        {/* Win Probability Control */}
        <div className='space-y-2'>
          <div className='text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]'>
            Probability Presets
          </div>
          <div aria-label='Slot probability presets' className='grid grid-cols-3 gap-2' role='group'>
            {SLOT_PROBABILITY_PRESETS.map((preset) => {
              const isActive = winProbability === preset.value
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`slotmachine-probability-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    setWinProbability(preset.value)
                  }}
                  size='sm'
                  variant={isActive ? 'primary' : 'secondary'}
                >
                  {preset.label}
                </Button>
              )
            })}
          </div>
        </div>

        <NumberInput
          label='WIN PROBABILITY %'
          value={winProbability}
          onChange={(val) => {
            setWinProbability(val)
          }}
          min={0}
          max={100}
          step={5}
          precision={0}
        />

        {/* Force Outcomes Grid */}
        <div className='space-y-2'>
          <div className='text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]'>
            Force Outcomes
          </div>

          <div aria-label='Slot forced outcomes' className='grid grid-cols-2 gap-2' role='group'>
            <ForceOutcomeButton
              data-testid='slotmachine-queue-win-5'
              type='win'
              count={5}
              onClick={() => {
                queueForcedOutcomes('win', 5)
              }}
            />
            <ForceOutcomeButton
              data-testid='slotmachine-queue-win-10'
              type='win'
              count={10}
              onClick={() => {
                queueForcedOutcomes('win', 10)
              }}
            />
            <ForceOutcomeButton
              data-testid='slotmachine-queue-lose-5'
              type='lose'
              count={5}
              onClick={() => {
                queueForcedOutcomes('lose', 5)
              }}
            />
            <ForceOutcomeButton
              data-testid='slotmachine-queue-lose-10'
              type='lose'
              count={10}
              onClick={() => {
                queueForcedOutcomes('lose', 10)
              }}
            />
          </div>
        </div>

        {/* Clear Queue Button */}
        <Button
          data-testid='slot-machine-section-clear-queue'
          onClick={() => {
            clearQueue()
          }}
          variant='ghost'
          size='sm'
          className='w-full'
          disabled={queueLength === 0}
        >
          Clear Queue
        </Button>
      </div>
    </Section>
  )
}
