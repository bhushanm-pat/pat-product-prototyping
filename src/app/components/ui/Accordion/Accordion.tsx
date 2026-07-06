/**
 * Accordion Component
 *
 * Collapsible section component matching native PlayFame creator profile sections.
 * On mobile: collapsed by default, clickable title with arrow indicator.
 *
 * PRODUCTION REFERENCE:
 * - frontend/patrianna-ui-features/packages/creators-core/src/components/Accordion/
 * - Accordion.module.scss
 *
 * @example
 * ```tsx
 * <Accordion title="Stream Keys & URLs">
 *   <StreamKeysContent />
 * </Accordion>
 *
 * <Accordion title="Payment" description="Bank account for receiving earnings" defaultOpen>
 *   <PaymentContent />
 * </Accordion>
 * ```
 */

import { useState, type ReactNode, type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import '@/app/styles/creator/creator-profile.css'
import { m as MotionEl } from 'motion/react'

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Title displayed in the accordion header */
  title: string
  /** Optional description displayed below the title (always visible) */
  description?: string
  /** Content to render inside the collapsible body */
  children: ReactNode
  /** Whether the accordion starts expanded */
  defaultOpen?: boolean
}

/**
 * Accordion - Collapsible section component for creator profile.
 * Uses CSS classes from creator-profile.css for styling.
 */
export function Accordion({ title, description, children, defaultOpen = false, className, ...props }: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className={cn('creator-accordion', className)} {...props}>
      <MotionEl.button
        data-testid='accordion-is-open'
        type='button'
        className={cn('creator-accordion__title', isOpen && 'creator-accordion__title--open')}
        onClick={() => {
          setIsOpen(!isOpen)
        }}
        aria-expanded={isOpen}
      >
        {title}
      </MotionEl.button>
      {description && <p className='creator-accordion__description'>{description}</p>}
      <div className={cn('creator-accordion__body', isOpen && 'creator-accordion__body--expanded')}>
        <div className='creator-accordion__body-content'>{children}</div>
      </div>
    </div>
  )
}

Accordion.displayName = 'Accordion'

export default Accordion
