/**
 * Lucky Drop demo controls: force the next shop-purchase roll outcome and
 * inspect session strike state.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands/_types'
import { LUCKY_DROP_BRANDS, useLuckyDropActions, useLuckyDropStore } from '@/app/stores/offers/useLuckyDropStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { LabFeaturePanel } from '@/demo-ui/components/sections/prototype-lab/LabFeaturePanel'

interface LuckyDropLabProps {
  brandId: BrandId
}

/**
 * Renders Lucky Drop demo controls for the active brand.
 *
 * @returns Prototype Lab block for the Lucky Drop purchase roll.
 */
export const LuckyDropLab: React.FC<LuckyDropLabProps> = ({ brandId }) => {
  const { lastDrop, bestMultiplier, strikeCount, queuedCount } = useLuckyDropStore(
    useShallow((state) => ({
      lastDrop: state.lastDrop,
      bestMultiplier: state.bestMultiplier,
      strikeCount: state.strikeCount,
      queuedCount: state.forcedQueue.length,
    })),
  )
  const { queueForcedDrops, reset } = useLuckyDropActions()
  const supported = LUCKY_DROP_BRANDS.has(brandId)

  return (
    <LabFeaturePanel
      title={`Lucky Drop — ${brandId}`}
      rows={[
        {
          label: 'Last drop',
          value: !supported ? 'unsupported brand' : lastDrop ? `${String(lastDrop.multiplier)}x` : 'none',
        },
        { label: 'Best / strikes', value: supported ? `${String(bestMultiplier)}x / ${String(strikeCount)}` : '—' },
        { label: 'Forced queue', value: supported ? String(queuedCount) : '—' },
      ]}
    >
      <Button
        variant='primary'
        data-testid='lab-lucky-drop-force-5x'
        disabled={!supported}
        onClick={() => {
          queueForcedDrops([5])
        }}
      >
        Force 5x next purchase
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-lucky-drop-force-2x'
        disabled={!supported}
        onClick={() => {
          queueForcedDrops([2])
        }}
      >
        Force 2x
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-lucky-drop-force-miss'
        disabled={!supported}
        onClick={() => {
          queueForcedDrops([null])
        }}
      >
        Force no strike
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-lucky-drop-reset'
        disabled={!supported}
        onClick={() => {
          reset()
        }}
      >
        Reset
      </Button>
    </LabFeaturePanel>
  )
}
