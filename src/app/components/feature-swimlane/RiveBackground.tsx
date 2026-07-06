/**
 * RiveBackground Component
 *
 * Animated Rive background for the feature swimlane section.
 */

import { useEffect } from 'react'
import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas-lite'

interface RiveBackgroundProps {
  src?: string
}

/**
 * Renders the Rive Background mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RiveBackground({ src = '/assets/rive/emoji.riv' }: RiveBackgroundProps) {
  const { RiveComponent, rive } = useRive({
    src,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Cover,
      alignment: Alignment.Center,
    }),
  })

  useEffect(() => {
    if (rive) {
      // Use state machine if available for better animation control
      if (rive.stateMachineNames.length > 0) {
        rive.play(rive.stateMachineNames[0])
      }
    }
  }, [rive])

  return <RiveComponent className='feature-background__rive' />
}

export default RiveBackground
