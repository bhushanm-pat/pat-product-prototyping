/**
 * PopupOpenSection Component
 * Controls for the popup open/close animation played by popups that are
 * launched from a home feature icon (questline, random reward, lottery,
 * chain offer). Style + intensity drive the trajectory; duration and the
 * reveal trigger control timing of the in-popup reveal animation.
 */

import React from 'react'
import { Section } from './Section'
import { Button } from '../ui/Button'
import { Slider } from '../ui/forms/Slider'
import { Select } from '../ui/forms/Select'
import { getPopupOpenIntensityGroups, POPUP_OPEN_STYLE_OPTIONS } from '@/app/animations/popupOpen/popupOpenPresets'
import type { PopupOpenStyle } from '@/app/animations/popupOpen/types'
import { usePopupOpenAnimationActions, usePopupOpenAnimationConfig } from '@/app/stores/core/usePopupOpenAnimationStore'

/**
 * Renders the Popup open/close animation controls section.
 *
 * @returns JSX for the popup open/close editor section.
 */
export const PopupOpenSection: React.FC = () => {
  const { style, intensity, durationMs, contentRevealAt } = usePopupOpenAnimationConfig()
  const { setStyle, setIntensity, setDurationMs, setContentRevealAt, applyIntensityGroup } =
    usePopupOpenAnimationActions()

  const intensityGroups = getPopupOpenIntensityGroups(style)
  const isAnimated = style !== 'none'

  return (
    <Section title='Popup open/close' defaultOpen={true} data-testid='popup-open-section'>
      <div className='space-y-4'>
        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Popup open</div>

          <Select
            label='TYPE'
            value={style}
            onChange={(value: PopupOpenStyle) => {
              setStyle(value)
            }}
            options={POPUP_OPEN_STYLE_OPTIONS}
            data-testid='popup-open-style-select'
          />
        </div>

        <Slider
          label='INTENSITY'
          min={0}
          max={1}
          step={0.05}
          value={intensity}
          onChange={setIntensity}
          disabled={!isAnimated}
          data-testid='popup-open-intensity-slider'
        />

        {isAnimated && (
          <div className='space-y-2'>
            <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Intensity Presets</div>
            <div aria-label='Popup open intensity presets' className='grid grid-cols-2 gap-2' role='group'>
              {intensityGroups.map((group) => {
                const isActive =
                  intensity === group.intensity &&
                  durationMs === group.durationMs &&
                  contentRevealAt === group.contentRevealAt
                return (
                  <Button
                    aria-pressed={isActive}
                    data-testid={`popup-open-preset-${group.id}`}
                    key={group.id}
                    onClick={() => {
                      applyIntensityGroup(group)
                    }}
                    size='sm'
                    variant={isActive ? 'primary' : 'secondary'}
                  >
                    {group.label}
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        <Slider
          label='DURATION'
          min={100}
          max={2000}
          step={50}
          value={durationMs}
          onChange={setDurationMs}
          unit='ms'
          disabled={!isAnimated}
          data-testid='popup-open-duration-slider'
        />

        <Slider
          label='REVEAL AT'
          min={0}
          max={100}
          step={5}
          value={contentRevealAt}
          onChange={setContentRevealAt}
          unit='%'
          tooltip='When the popup content reveal animation starts, as a percentage of the open duration'
          disabled={!isAnimated}
          data-testid='popup-open-reveal-slider'
        />

        <p className='text-[10px] leading-snug text-text-tertiary'>
          Applies to popups opened from a home feature icon. Closing plays the animation back to the icon at 70% of the
          duration.
        </p>
      </div>
    </Section>
  )
}
