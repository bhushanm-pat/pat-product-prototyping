/**
 * FeatureIconsRow Component
 *
 * Horizontal scrolling row of feature icons (quests, chain offers, etc.)
 */

import type { ReactNode } from 'react'

import { useDragScroll } from '@/app/hooks/useDragScroll'

interface FeatureIconsRowProps {
  children: ReactNode
}

/**
 * Renders the Feature Icons Row mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FeatureIconsRow({ children }: FeatureIconsRowProps) {
  const { ref: dragScrollRef } = useDragScroll({ enableWheelScroll: true })

  return (
    <div data-testid='feature-icons-container' className='feature-icons-container'>
      <div ref={dragScrollRef} className='feature-icons-scroll'>
        {children}
      </div>
    </div>
  )
}

interface FeatureIconsItemProps {
  children: ReactNode
}

/**
 * Renders the Feature Icons Item mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FeatureIconsItem({ children }: FeatureIconsItemProps) {
  return <div className='feature-icons-item'>{children}</div>
}

export default FeatureIconsRow
