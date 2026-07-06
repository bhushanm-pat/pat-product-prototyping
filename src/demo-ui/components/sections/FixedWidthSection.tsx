/**
 * FixedWidthSection Component
 *
 * Displays fixed width options for the PlayFame container viewport.
 * When selected, the container uses the exact pixel width with no content scaling.
 *
 * @remarks
 * - Fixed widths represent common device viewport widths
 * - Scale factor is always 1 (no scaling)
 * - Height fills available space
 * - Selection is mutually exclusive with phone device selection
 */

import React from 'react'
import { LayoutGroup } from 'motion/react'
import { Monitor } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { Section } from './Section'
import { OptionCard } from '../ui/forms/OptionCard'
import { useLayoutStore } from '@/stores/layoutStore'
import { syncCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'

/**
 * Fixed width option configuration
 */
interface FixedWidthOption {
  /** Width in pixels */
  width: number
  /** Display label */
  label: string
  /** Description of common devices at this width */
  description: string
}

/**
 * Available fixed width options.
 * These represent common viewport widths across devices.
 */
const FIXED_WIDTH_OPTIONS: FixedWidthOption[] = [
  { width: 414, label: '414px', description: 'iPhone 6/7/8 Plus' },
  { width: 375, label: '375px', description: 'iPhone 6/7/8/SE' },
  { width: 360, label: '360px', description: 'Common Android' },
  { width: 320, label: '320px', description: 'iPhone 5/SE (1st)' },
]
const DEFAULT_FIXED_WIDTH = 375

/**
 * FixedWidthSection Component
 */
export const FixedWidthSection: React.FC = () => {
  const layoutId = React.useId()
  const { viewportMode, selectedFixedWidth, setFixedWidth } = useLayoutStore(
    useShallow((state) => ({
      viewportMode: state.viewportMode,
      selectedFixedWidth: state.selectedFixedWidth,
      setFixedWidth: state.setFixedWidth,
    })),
  )
  const selectedWidthExists = FIXED_WIDTH_OPTIONS.some((option) => option.width === selectedFixedWidth)
  const activeFixedWidth = selectedWidthExists ? selectedFixedWidth : DEFAULT_FIXED_WIDTH

  React.useEffect(() => {
    if (viewportMode === 'fixedWidth' && !selectedWidthExists) {
      setFixedWidth(DEFAULT_FIXED_WIDTH)
    }
  }, [selectedWidthExists, setFixedWidth, viewportMode])

  return (
    <Section title='Fixed Widths' defaultOpen={true} data-testid='fixed-width-section'>
      <LayoutGroup id={layoutId}>
        <div className='grid grid-cols-2 gap-2' role='radiogroup' aria-label='Fixed width'>
          {FIXED_WIDTH_OPTIONS.map((option) => {
            const isSelected = viewportMode === 'fixedWidth' && activeFixedWidth === option.width
            return (
              <OptionCard
                key={option.width}
                label={option.label}
                description={option.description}
                icon={
                  <Monitor
                    className={`h-3 w-3 ${isSelected ? 'text-accent' : 'text-[var(--text-tertiary)]'}`}
                    data-testid={`fixed-width-option-${String(option.width)}-icon`}
                    aria-hidden='true'
                  />
                }
                isSelected={isSelected}
                onSelect={() => {
                  setFixedWidth(option.width)
                  syncCurrentDemoShareUrl()
                }}
                layoutId={layoutId}
                layoutPrefix='fixed-width'
                data-testid={`fixed-width-option-${String(option.width)}`}
              />
            )
          })}
        </div>
      </LayoutGroup>
    </Section>
  )
}
