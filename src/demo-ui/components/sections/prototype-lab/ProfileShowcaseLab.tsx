/**
 * Profile Showcase demo controls: inspect and reset the curated featured
 * badge selection.
 */

import React from 'react'
import type { BrandId } from '@/app/brands/_types'
import { isProfileShowcaseSupportedBrand } from '@/app/data/prototypes/profileShowcase'
import {
  useProfileShowcaseActions,
  useProfileShowcaseForBrand,
} from '@/app/stores/features/prototypes/useProfileShowcaseStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { LabFeaturePanel } from '@/demo-ui/components/sections/prototype-lab/LabFeaturePanel'

interface ProfileShowcaseLabProps {
  brandId: BrandId
}

/**
 * Renders Profile Showcase demo controls for the active brand.
 *
 * @returns Prototype Lab block for the profile featured-badge loadout.
 */
export const ProfileShowcaseLab: React.FC<ProfileShowcaseLabProps> = ({ brandId }) => {
  const { selectedId } = useProfileShowcaseForBrand(brandId)
  const { reset } = useProfileShowcaseActions()
  const supported = isProfileShowcaseSupportedBrand(brandId)

  return (
    <LabFeaturePanel
      title={`Profile Showcase — ${brandId}`}
      rows={[
        {
          label: 'Selected',
          value: !supported ? 'unsupported brand' : (selectedId ?? 'auto (best progress)'),
        },
      ]}
    >
      <Button
        variant='secondary'
        data-testid='lab-profile-showcase-reset'
        disabled={!supported}
        onClick={() => {
          reset()
        }}
      >
        Reset selection
      </Button>
    </LabFeaturePanel>
  )
}
