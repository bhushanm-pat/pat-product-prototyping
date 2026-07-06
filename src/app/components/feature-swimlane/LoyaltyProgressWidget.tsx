/**
 * LoyaltyProgressWidget Component
 *
 * Displays loyalty level progress with current and next level icons.
 */

import type { CSSProperties } from 'react'

interface LoyaltyProgressWidgetProps {
  progress: number
  currentLevelName: string
  currentLevelIcon: string
  nextLevelName: string
  nextLevelIcon: string
  onClick?: () => void
}

/**
 * Renders the Loyalty Progress Widget mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function LoyaltyProgressWidget({
  progress,
  currentLevelName,
  currentLevelIcon,
  nextLevelName,
  nextLevelIcon,
  onClick,
}: LoyaltyProgressWidgetProps) {
  const progressStyle = {
    '--loyalty-progress-value': progress,
  } as CSSProperties

  return (
    <div
      data-testid='loyalty-progress-widget'
      className={`loyalty-widget-wrapper ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={onClick}
    >
      <section className='loyalty-widget'>
        <div className='loyalty-widget__progress-wrapper'>
          {/* Current Level Icon */}
          <div className='loyalty-widget__level-icon loyalty-widget__level-icon--current'>
            <img alt={currentLevelName} src={currentLevelIcon} className='loyalty-widget__level-img' />
          </div>

          {/* Progress Bar */}
          <div className='loyalty-widget__progress-bar' style={progressStyle}>
            <div className='loyalty-widget__progress-fill' style={progressStyle} />
            <span className='loyalty-widget__progress-text'>{progress}%</span>
          </div>

          {/* Next Level Icon */}
          <div className='loyalty-widget__level-icon loyalty-widget__level-icon--next'>
            <img alt={nextLevelName} src={nextLevelIcon} className='loyalty-widget__level-img' />
          </div>
        </div>
      </section>
    </div>
  )
}

export default LoyaltyProgressWidget
