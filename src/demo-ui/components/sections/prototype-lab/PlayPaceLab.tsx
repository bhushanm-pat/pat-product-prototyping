/**
 * Play Pace demo controls: inspect the live session pace record and reset it.
 */

import React from 'react'
import type { BrandId } from '@/app/brands/_types'
import { isPlayPaceSupportedBrand } from '@/app/data/prototypes/playPace'
import { usePlayPaceActions, usePlayPaceForBrand } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { LabFeaturePanel } from '@/demo-ui/components/sections/prototype-lab/LabFeaturePanel'

interface PlayPaceLabProps {
  brandId: BrandId
}

/**
 * Renders Play Pace demo controls for the active brand.
 *
 * @returns Prototype Lab block for the Play Pace session card.
 */
export const PlayPaceLab: React.FC<PlayPaceLabProps> = ({ brandId }) => {
  const session = usePlayPaceForBrand(brandId)
  const { resetBrand } = usePlayPaceActions()
  const supported = isPlayPaceSupportedBrand(brandId)

  return (
    <LabFeaturePanel
      title={`Play Pace — ${brandId}`}
      rows={[
        {
          label: 'Session',
          value: !supported ? 'unsupported brand' : session ? `${String(session.routeCount)} routes` : 'no record yet',
        },
        {
          label: 'Games seen',
          value: supported && session ? String(session.gameCodes.length) : '—',
        },
      ]}
    >
      <Button
        variant='secondary'
        data-testid='lab-play-pace-reset'
        disabled={!supported}
        onClick={() => {
          resetBrand(brandId)
        }}
      >
        Reset session record
      </Button>
    </LabFeaturePanel>
  )
}
