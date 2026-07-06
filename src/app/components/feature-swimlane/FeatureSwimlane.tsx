/**
 * FeatureSwimlane Component
 *
 * Main container for the feature swimlane section in the lobby.
 * Includes: Rive background, loyalty progress widget, and dynamic feature icons.
 *
 * Feature icons are dynamically rendered from the offer registry using useIconSlots.
 * Questline icons are hidden after navigation when:
 * - Expired with no claimable rewards
 * - Expired with grace period also expired
 * - Completed with all rewards claimed
 */

import { useMemo } from 'react'
import { RiveBackground } from './RiveBackground'
import { LoyaltyProgressWidget } from './LoyaltyProgressWidget'
import { FeatureIconsRow, FeatureIconsItem } from './FeatureIconsRow'
import { DynamicFeatureIcon } from './DynamicFeatureIcon'
import { useIconSlots } from '@/app/hooks/useIconSlots'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { getLevelByXP, getNextLevel, calculateProgressPercentage } from '@/app/data/loyaltyLevels'

interface FeatureSwimlaneProps {
  /** Click handler for loyalty widget */
  onLoyaltyClick?: () => void
  /** Whether to show the loyalty widget and Rive background (false for brands without loyalty) */
  showLoyalty?: boolean
}

/**
 * Renders the Feature Swimlane mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FeatureSwimlane({ onLoyaltyClick, showLoyalty = true }: FeatureSwimlaneProps) {
  // Get dynamic icon slots, hiding expired/completed questlines after navigation
  const slots = useIconSlots({ showInactive: false })

  // Get loyalty data from store
  const { xp } = useLoyaltyData()
  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const nextLevel = useMemo(() => getNextLevel(currentLevel) ?? currentLevel, [currentLevel])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])

  return (
    <div data-testid='feature-swimlane-section' className='feature-section'>
      {/* Background with Rive animation — only for brands with loyalty */}
      {showLoyalty && (
        <div className='feature-background'>
          <div className='feature-background__gradient'>
            <RiveBackground />
          </div>
        </div>
      )}

      {/* Swimlane content */}
      <div className='feature-swimlane'>
        {/* Loyalty Progress Widget — only for brands with loyalty program */}
        {showLoyalty && (
          <div className='loyalty-widget-container'>
            <LoyaltyProgressWidget
              data-testid='feature-swimlane-loyalty-widget'
              progress={Math.round(progressPercentage)}
              currentLevelName={currentLevel.name}
              currentLevelIcon={currentLevel.icon}
              nextLevelName={nextLevel.name}
              nextLevelIcon={nextLevel.icon}
              onClick={onLoyaltyClick}
            />
          </div>
        )}

        {/* Dynamic Feature Icons Row - ALL offers from registry */}
        <FeatureIconsRow>
          {slots.map((slot) => (
            <FeatureIconsItem key={slot.slotId}>
              <DynamicFeatureIcon slot={slot} />
            </FeatureIconsItem>
          ))}
        </FeatureIconsRow>
      </div>
    </div>
  )
}

export default FeatureSwimlane
