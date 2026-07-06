import { AnimatePresence, m } from 'motion/react'
import React, { useId, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/demo-ui/components/ui/Button'

export interface ControlGroupProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
  collapsible?: boolean
  className?: string
  rightElement?: React.ReactNode
  variant?: 'default' | 'card'
  isOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  'data-testid'?: string
}

/**
 * Renders the Control Group mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ControlGroup: React.FC<ControlGroupProps> = ({
  title,
  children,
  defaultOpen = true,
  collapsible = false,
  className = '',
  rightElement,
  variant = 'default',
  isOpen: isOpenProp,
  onOpenChange,
  'data-testid': testId,
}) => {
  const generatedId = useId()
  const panelId = `${testId ?? generatedId}-content`
  const headerId = `${testId ?? generatedId}-header`
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isControlled = isOpenProp !== undefined
  const isOpen = isControlled ? isOpenProp : internalOpen

  const toggle = () => {
    if (!collapsible) return
    const nextOpen = !isOpen
    if (isControlled) {
      onOpenChange?.(nextOpen)
    } else {
      setInternalOpen(nextOpen)
    }
  }

  const isCard = variant === 'card'
  const showTitleSection = collapsible || title.trim() !== ''

  return (
    <div
      data-testid={testId}
      className={`
      ${isCard ? 'border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-hover)] overflow-hidden' : 'border-b border-[var(--border-subtle)] pb-2 last:border-0'}
      ${className}
    `}
    >
      {showTitleSection && (
        <div
          className={`
            flex items-center justify-between py-1.5
            ${isCard ? 'px-3 bg-[var(--bg-active)] border-b border-[var(--border-subtle)]' : ''}
          `}
        >
          {collapsible ? (
            <Button
              id={headerId}
              type='button'
              data-testid={testId ? `${testId}-toggle` : 'control-group-toggle'}
              aria-controls={panelId}
              aria-expanded={isOpen}
              variant='ghost'
              size='sm'
              className='min-w-0 flex-1 justify-start gap-2 bg-transparent p-0 text-left hover:text-[var(--text-primary)] focus:ring-1 focus:ring-accent/50 focus:ring-inset'
              onClick={toggle}
            >
              <GroupHeaderContent collapsible={collapsible} isOpen={isOpen} title={title} />
            </Button>
          ) : (
            <div className='flex min-w-0 flex-1 items-center gap-2' data-testid='control-group-toggle'>
              <GroupHeaderContent collapsible={collapsible} isOpen={isOpen} title={title} />
            </div>
          )}

          {Boolean(rightElement) && (
            <div
              data-testid={testId ? `${testId}-actions` : 'control-group-stop-propagation'}
              onClick={(e) => {
                e.stopPropagation()
              }}
            >
              {rightElement}
            </div>
          )}
        </div>
      )}

      <AnimatePresence initial={false}>
        {(isOpen || !collapsible) && (
          <m.div
            id={panelId}
            aria-labelledby={collapsible ? headerId : undefined}
            role={collapsible ? 'region' : undefined}
            initial={collapsible ? { height: 0, opacity: 0 } : undefined}
            animate={collapsible ? { height: 'auto', opacity: 1 } : undefined}
            exit={collapsible ? { height: 0, opacity: 0 } : undefined}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className='overflow-hidden'
          >
            <div className={`${isCard ? 'p-3' : 'pt-2'} space-y-3 ms-1 ps-2 border-s border-[var(--border-subtle)]`}>
              {children}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function GroupHeaderContent({ collapsible, isOpen, title }: { collapsible: boolean; isOpen: boolean; title: string }) {
  return (
    <>
      {collapsible && (
        <m.div animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.2 }} className='text-text-tertiary'>
          <ChevronRight size={10} aria-hidden='true' />
        </m.div>
      )}
      <span
        className={`text-xs font-semibold uppercase tracking-wider ${collapsible ? 'text-text-secondary group-hover:text-text-primary' : 'text-text-secondary'}`}
      >
        {title}
      </span>
    </>
  )
}
