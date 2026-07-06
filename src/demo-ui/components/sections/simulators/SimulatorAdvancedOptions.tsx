import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { m, AnimatePresence } from 'motion/react'
import { Button } from '@/demo-ui/components/ui/Button'

interface SimulatorAdvancedOptionsProps {
  /** Expert controls hidden until the group is expanded. */
  children: ReactNode
  /** Disclosure label; defaults to "Advanced". */
  label?: string
  /** Compact summary of the collapsed configuration (e.g. "8 prizes"). */
  summary?: string
  'data-testid'?: string
}

/**
 * Renders a collapsed-by-default disclosure for expert simulator options.
 *
 * Keeps quick-start forms short: common controls stay visible while
 * fine-grained configuration (per-quest setup, prize tables) collapses
 * behind one consistent "Advanced" row across simulator sections.
 *
 * @param props - Disclosure label, collapsed summary, and expert controls.
 * @returns Shared advanced-options disclosure chrome.
 */
export function SimulatorAdvancedOptions({
  children,
  label = 'Advanced',
  summary,
  'data-testid': dataTestId,
}: SimulatorAdvancedOptionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const contentId = useId()

  return (
    <div className='rounded-md border border-border-subtle'>
      <Button
        aria-controls={contentId}
        aria-expanded={isOpen}
        className='!h-auto w-full justify-start px-3 py-2 text-start [&>div]:w-full [&>div]:justify-between'
        data-testid={dataTestId}
        onClick={() => {
          setIsOpen((open) => !open)
        }}
        size='sm'
        variant='ghost'
      >
        <span className='text-xs font-medium uppercase tracking-wider text-text-secondary'>{label}</span>
        <span className='flex min-w-0 items-center gap-2'>
          {summary !== undefined && <span className='truncate text-xs text-text-tertiary'>{summary}</span>}
          <m.span animate={{ rotate: isOpen ? 180 : 0 }} className='text-text-tertiary' transition={{ duration: 0.2 }}>
            <ChevronDown size={12} aria-hidden='true' />
          </m.span>
        </span>
      </Button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            animate={{ height: 'auto', opacity: 1 }}
            className='overflow-hidden'
            exit={{ height: 0, opacity: 0 }}
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
          >
            <div className='space-y-4 border-t border-border-subtle px-3 pb-3 pt-3'>{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
