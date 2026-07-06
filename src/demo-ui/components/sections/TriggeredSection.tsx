/**
 * TriggeredSection Component
 *
 * Controls for triggering one-shot celebration animations in the PlayFame mock.
 * Contains subsections for different animation types like fireworks.
 */

import React from 'react'
import { Section } from './Section'
import { ControlGroup } from '../ui/forms/ControlGroup'
import { FireworkSubsection } from './FireworkSubsection'

/**
 * Renders the Triggered Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TriggeredSection: React.FC = () => {
  return (
    <Section title='Triggered' defaultOpen={false} data-testid='triggered-section'>
      <ControlGroup title='Firework' collapsible defaultOpen data-testid='firework-control-group'>
        <FireworkSubsection />
      </ControlGroup>
    </Section>
  )
}
