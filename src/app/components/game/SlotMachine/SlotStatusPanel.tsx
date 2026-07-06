import { AnimatePresence, m } from 'motion/react'

import { sx } from '@/shared/utils/sx'

interface SlotStatusPanelProps {
  effectiveBalance: number
  jackpot: number
  lastWin: number
}

/** Displays balance, jackpot, and transient win amount without layout shifts. */
export function SlotStatusPanel({ effectiveBalance, jackpot, lastWin }: SlotStatusPanelProps) {
  return (
    <div
      className='relative flex justify-between items-center px-3 py-2 rounded-lg'
      style={sx({
        backgroundColor: 'var(--color-surface-elevated)',
        border: '1px solid var(--color-border-default)',
      })}
    >
      <div className='flex flex-col'>
        <span className='text-xs uppercase tracking-wider' style={sx({ color: 'var(--color-text-muted)' })}>
          Balance
        </span>
        <span className='text-lg font-bold' style={sx({ color: 'var(--color-gc)' })}>
          {effectiveBalance.toLocaleString()}
        </span>
      </div>

      <div className='flex flex-col items-end'>
        <span className='text-xs uppercase tracking-wider' style={sx({ color: 'var(--color-text-muted)' })}>
          Jackpot
        </span>
        <span className='text-lg font-bold' style={sx({ color: 'var(--color-warning)' })}>
          {jackpot.toLocaleString()}
        </span>
      </div>

      <AnimatePresence>
        {lastWin > 0 && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='absolute inset-0 flex flex-col items-center justify-center pointer-events-none'
            style={sx({ zIndex: 10 })}
          >
            <m.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className='text-xs uppercase tracking-widest font-semibold'
              style={sx({ color: 'var(--color-success)' })}
            >
              You Won
            </m.span>
            <m.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.2,
                type: 'spring',
                stiffness: 300,
                damping: 15,
              }}
              className='text-2xl font-black'
              style={sx({
                color: 'var(--color-success)',
                textShadow: '0 0 20px oklch(from var(--color-success) l c h / 0.6)',
              })}
            >
              +{lastWin.toLocaleString()}
            </m.span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
