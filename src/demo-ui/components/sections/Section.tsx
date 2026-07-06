/**
 * Section Component - Ported from mdimension
 * Uses exact same CSS classes for identical styling.
 */

import React, { useState, useEffect, useId, useRef } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { m, AnimatePresence } from 'motion/react'
import { slugify } from '@/demo-ui/lib/slugify'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

export interface SectionProps {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
  className?: string
  contentClassName?: string
  bodyClassName?: string
  headerAction?: React.ReactNode
  onReset?: () => void
  onOpenChange?: (isOpen: boolean) => void
  openWhenDefaultOpen?: boolean
  'data-testid'?: string
}

/**
 * Renders the Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Section: React.FC<SectionProps> = ({
  title,
  defaultOpen = false,
  children,
  bodyClassName = '',
  className = '',
  contentClassName = '',
  headerAction,
  onReset,
  onOpenChange,
  openWhenDefaultOpen = false,
  'data-testid': dataTestId,
}) => {
  const storageKey = sectionStorageKey(dataTestId ?? title)
  const generatedId = useId()
  const contentId = `${slugify(dataTestId ?? `${title}-${generatedId}`, 'section')}-section-content`
  const headerId = `${contentId}-header`
  const sectionRef = useRef<HTMLDivElement>(null)
  const openedForDefaultRef = useRef(false)
  const { clearTimeouts: clearScrollTimer, scheduleTimeout: scheduleScrollTimer } = useTimeoutRegistry()

  const [isOpen, setIsOpen] = useState(() => {
    const shouldOpenForDefault = openWhenDefaultOpen && defaultOpen
    openedForDefaultRef.current = shouldOpenForDefault
    return shouldOpenForDefault ? true : readStoredOpenState(storageKey, defaultOpen)
  })

  useEffect(() => {
    if (!openWhenDefaultOpen) return
    if (!defaultOpen) {
      openedForDefaultRef.current = false
      return
    }
    if (openedForDefaultRef.current) return

    openedForDefaultRef.current = true
    setIsOpen(true)
  }, [defaultOpen, openWhenDefaultOpen])

  useEffect(() => {
    persistSectionOpenState(storageKey, isOpen)
    onOpenChange?.(isOpen)
  }, [isOpen, onOpenChange, storageKey])

  const handleToggle = () => {
    const willOpen = !isOpen
    clearScrollTimer()
    setIsOpen(willOpen)
    if (willOpen && sectionRef.current) {
      scheduleScrollTimer(() => {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }, 100)
    }
  }

  return (
    <div
      ref={sectionRef}
      className={`group relative overflow-hidden border-b border-[var(--border-subtle)] last:border-b-0 ${className}`}
      data-testid={dataTestId}
    >
      <div className='flex items-center bg-[var(--bg-hover)] border-b border-[var(--border-subtle)] hover:bg-[var(--bg-active)] transition-colors duration-200'>
        <m.button
          type='button'
          onClick={handleToggle}
          id={headerId}
          className='flex-1 flex items-center py-3 px-4 text-left bg-transparent cursor-pointer'
          aria-expanded={isOpen}
          aria-controls={contentId}
          data-state={isOpen ? 'open' : 'closed'}
          data-testid={dataTestId !== undefined ? `${dataTestId}-header` : undefined}
        >
          <div className='flex items-center gap-3'>
            <div
              aria-hidden='true'
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                isOpen
                  ? 'bg-[var(--theme-accent)] shadow-[0_0_6px_2px_var(--theme-accent)]'
                  : 'bg-[var(--text-tertiary)] group-hover:bg-[var(--text-secondary)]'
              }`}
            />

            <h3
              className={`text-[11px] font-bold tracking-widest uppercase transition-colors duration-200 ${isOpen ? 'text-[var(--text-primary)] text-glow-subtle' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'}`}
            >
              {title}
            </h3>
          </div>
        </m.button>

        <div className='flex items-center gap-1 pe-3'>
          {headerAction}
          {isOpen && onReset ? (
            <m.button
              aria-label={`Reset ${title}`}
              className='grid h-7 w-7 place-items-center rounded text-text-tertiary transition-colors hover:bg-[var(--bg-hover)] hover:text-accent'
              data-testid={dataTestId !== undefined ? `${dataTestId}-reset` : undefined}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={(event) => {
                event.stopPropagation()
                onReset()
              }}
              type='button'
            >
              <RotateCcw size={12} aria-hidden='true' />
            </m.button>
          ) : null}

          <m.button
            aria-controls={contentId}
            aria-expanded={isOpen}
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${title}`}
            className='grid h-7 w-7 place-items-center rounded text-text-tertiary transition-colors hover:bg-[var(--bg-hover)] hover:text-text-primary'
            data-testid={dataTestId !== undefined ? `${dataTestId}-toggle` : undefined}
            onClick={handleToggle}
            type='button'
          >
            <m.span
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`transition-colors duration-200 ${isOpen ? 'text-accent' : 'text-text-tertiary opacity-50 group-hover:opacity-100'}`}
            >
              <ChevronDown size={10} strokeWidth={2.5} aria-hidden='true' />
            </m.span>
          </m.button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            id={contentId}
            role='region'
            aria-labelledby={headerId}
            data-state='open'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
            className={`overflow-hidden bg-[var(--bg-panel)]/30 ${contentClassName}`}
          >
            <div
              className={`px-4 pb-4 pt-2 space-y-5 ${bodyClassName}`}
              data-testid={dataTestId !== undefined ? `${dataTestId}-body` : undefined}
            >
              {children}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function sectionStorageKey(value: string): string {
  return `section-state-${slugify(value, 'section')}`
}

function readStoredOpenState(storageKey: string, defaultOpen: boolean): boolean {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === null) return defaultOpen
    const parsed: unknown = JSON.parse(stored)
    return typeof parsed === 'boolean' ? parsed : defaultOpen
  } catch {
    return defaultOpen
  }
}

function persistSectionOpenState(storageKey: string, isOpen: boolean): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(isOpen))
  } catch {
    // Section state is cosmetic; blocked storage must not break the workbench.
  }
}
