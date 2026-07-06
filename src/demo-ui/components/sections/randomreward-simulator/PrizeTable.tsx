/**
 * PrizeTable Component
 *
 * Displays the randomly generated prize table with a "Generate New" button.
 * Adapted from wheel-exporter-test project's PrizeTable pattern.
 */

import React from 'react'
import { Dices } from 'lucide-react'
import { Button } from '@/demo-ui/components/ui/Button'
import type { PrizeConfig } from '@/app/randomreward-simulator'
import { getPrizeDisplayInfo } from '@/demo-ui/lib/prizeGenerator'
import { sx } from '@/shared/utils/sx'

interface PrizeTableProps {
  /** List of prize configurations */
  prizes: PrizeConfig[]
  /** Callback to generate new prizes */
  onGenerateNew: () => void
  /** Whether controls are disabled */
  disabled?: boolean
}

/**
 * Renders the Prize Table mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PrizeTable: React.FC<PrizeTableProps> = ({ prizes, onGenerateNew, disabled = false }) => {
  return (
    <div className='space-y-3'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <span className='text-xs font-medium text-text-secondary'>Prize Table ({prizes.length} segments)</span>
        <Button
          data-testid='prize-table-generate-new'
          variant='secondary'
          size='sm'
          onClick={onGenerateNew}
          disabled={disabled}
          className='text-xs'
        >
          <Dices size={14} aria-hidden='true' />
          Generate New
        </Button>
      </div>

      {/* Prize List */}
      <div className='space-y-1'>
        {prizes.map((prize, index) => {
          const displayInfo = getPrizeDisplayInfo(prize)

          return (
            <div
              key={`${prize.type}-${String(prize.amount ?? prize.discount ?? prize.freeSpinsCount ?? 'segment')}-${String(index)}`}
              className='prize-table-item flex items-center justify-between px-3 py-2 rounded-md text-xs'
              style={
                {
                  '--prize-color': displayInfo.color,
                  backgroundColor: 'color-mix(in oklch, var(--prize-color) 12%, transparent)',
                  borderInlineStart: '3px solid var(--prize-color)',
                } as React.CSSProperties
              }
            >
              <div className='flex items-center gap-2'>
                <span className='font-medium text-text-primary'>{displayInfo.label}</span>
                <span className='text-text-tertiary'>({displayInfo.typeLabel})</span>
              </div>
              <span
                className='font-semibold px-2 py-0.5 rounded-full text-[10px]'
                style={sx({
                  color: 'var(--prize-color)',
                  background: 'color-mix(in oklch, var(--prize-color) 15%, transparent)',
                  border: '1px solid color-mix(in oklch, var(--prize-color) 30%, transparent)',
                })}
              >
                {displayInfo.weight}%
              </span>
            </div>
          )
        })}
      </div>

      {/* Total weight indicator */}
      <div className='text-[10px] text-text-tertiary text-right'>
        Total: {prizes.reduce((sum, prize) => sum + getPrizeDisplayInfo(prize).weight, 0)}%
      </div>
    </div>
  )
}
